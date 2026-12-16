<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\PlatformRevenue;
use App\Models\Shipment;
use App\Models\User;
use App\Models\Wallet;
use App\Models\WalletTransaction;
use App\Models\Withdrawal;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WalletService
{
    protected static function minWithdrawal(): float
    {
        return config('agrowaste.withdrawal.minimum');
    }

    protected static function withdrawalFee(): float
    {
        return config('agrowaste.withdrawal.fee');
    }

    protected static function minHoursBetweenWithdrawals(): int
    {
        return config('agrowaste.withdrawal.min_hours_between');
    }

    protected static function feePercent(): float
    {
        return config('agrowaste.platform_fee_percent');
    }

    /**
     * Catat mutasi transaksi wallet.
     */
    public function recordTransaction(string $userId, string $type, float $amount, ?string $description = null, string $status = 'success'): WalletTransaction
    {
        return WalletTransaction::create([
            'user_id'     => $userId,
            'type'        => $type,
            'amount'      => $amount,
            'description' => $description,
            'status'      => $status,
        ]);
    }

    /**
     * Ambil saldo wallet user.
     */
    public function getBalance(User $user): float
    {
        $wallet = Wallet::where('user_id', $user->id)->first();
        return $wallet ? (float) $wallet->balance : 0.0;
    }

    /**
     * Ajukan penarikan saldo.
     *
     * @throws \Exception
     */
    public function requestWithdrawal(User $user, float $amount, string $bankName, string $bankAccountNumber, string $bankAccountName): Withdrawal
    {
        if ($amount < self::minWithdrawal()) {
            throw new \Exception('Minimal penarikan adalah Rp ' . number_format(self::minWithdrawal(), 0, ',', '.') . '.');
        }

        $wallet = Wallet::where('user_id', $user->id)->first();
        if (!$wallet || $wallet->balance < $amount) {
            throw new \Exception('Saldo tidak mencukupi.');
        }

        $lastWithdrawal = Withdrawal::where('user_id', $user->id)
            ->whereIn('status', ['pending', 'diproses', 'selesai'])
            ->latest('created_at')
            ->first();

        if ($lastWithdrawal) {
            $hoursSinceLast = $lastWithdrawal->created_at->diffInMinutes(now()) / 60;
            if ($hoursSinceLast < self::minHoursBetweenWithdrawals()) {
                $sisaJam = (int) ceil(self::minHoursBetweenWithdrawals() - $hoursSinceLast);
                throw new \Exception("Anda baru bisa mengajukan penarikan lagi dalam {$sisaJam} jam.");
            }
        }

        $withdrawalCountThisMonth = Withdrawal::where('user_id', $user->id)
            ->whereIn('status', ['pending', 'diproses', 'selesai'])
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();

        $fee = $withdrawalCountThisMonth === 0 ? 0 : self::withdrawalFee();
        $netAmount = $amount - $fee;

        if ($netAmount <= 0) {
            throw new \Exception('Nominal penarikan terlalu kecil setelah dipotong biaya admin.');
        }

        return DB::transaction(function () use ($user, $wallet, $amount, $fee, $netAmount, $bankName, $bankAccountNumber, $bankAccountName) {
            $withdrawal = Withdrawal::create([
                'id' => Str::uuid()->toString(),
                'user_id' => $user->id,
                'amount' => $amount,
                'fee' => $fee,
                'net_amount' => $netAmount,
                'bank_name' => $bankName,
                'bank_account_number' => $bankAccountNumber,
                'bank_account_name' => $bankAccountName,
                'status' => 'pending',
            ]);

            $wallet->decrement('balance', $amount);

            $this->recordTransaction(
                (string) $user->id,
                'withdrawal',
                $amount,
                "Penarikan saldo ke rekening {$bankName} ({$bankAccountNumber})"
            );

            if ($fee > 0) {
                PlatformRevenue::create([
                    'id' => Str::uuid()->toString(),
                    'source' => 'withdrawal_fee',
                    'withdrawal_id' => $withdrawal->id,
                    'user_id' => $user->id,
                    'amount' => $fee,
                ]);
            }

            return $withdrawal;
        });
    }

    /**
     * Admin memproses (menyelesaikan atau menolak) permintaan penarikan.
     *
     * @throws \Exception
     */
    public function processWithdrawal(
        string $withdrawalId,
        string $status,
        ?string $adminNote = null,
        ?string $transferProofPath = null
    ): Withdrawal {
        $withdrawal = Withdrawal::findOrFail($withdrawalId);

        if ($withdrawal->status !== 'pending') {
            throw new \Exception('Penarikan ini sudah diproses sebelumnya dan tidak dapat diubah lagi.');
        }

        return DB::transaction(function () use ($withdrawal, $status, $adminNote, $transferProofPath) {
            if ($status === 'ditolak') {
                $wallet = Wallet::where('user_id', $withdrawal->user_id)->first();
                if ($wallet) {
                    $wallet->increment('balance', $withdrawal->amount);

                    $this->recordTransaction(
                        (string) $withdrawal->user_id,
                        'topup',
                        (float) $withdrawal->amount,
                        "Pengembalian saldo: Penarikan ditolak (" . ($adminNote ?? 'Oleh Admin') . ")"
                    );
                }

                PlatformRevenue::where('withdrawal_id', $withdrawal->id)->delete();
            }

            $withdrawal->update([
                'status'              => $status,
                'admin_note'          => $adminNote,
                'transfer_proof_path' => $status === 'selesai' ? $transferProofPath : null,
                'processed_at'        => now(),
            ]);

            return $withdrawal->fresh();
        });
    }

    /**
     * Kurir mengunggah bukti setoran cash COD ke rekening admin.
     *
     * @throws \Exception
     */
    public function uploadCodProof(Shipment $shipment, string $proofPath): Shipment
    {
        if ($shipment->cod_deposit_status !== 'menunggu_setor') {
            throw new \Exception('Pengiriman ini tidak sedang menunggu setoran COD.');
        }

        $shipment->update([
            'cod_deposit_status' => 'menunggu_verifikasi',
            'cod_proof_path' => $proofPath,
        ]);

        return $shipment;
    }

    /**
     * Admin memverifikasi setoran COD dari kurir.
     *
     * @throws \Exception
     */
    public function confirmCodSettlement(Shipment $shipment): void
    {
        if ($shipment->cod_deposit_status !== 'menunggu_verifikasi') {
            throw new \Exception('Setoran COD ini belum diunggah kurir atau sudah diproses.');
        }

        $order = $shipment->order;
        if (!$order || $order->metode_pembayaran !== 'cod') {
            throw new \Exception('Data pesanan untuk pengiriman ini tidak valid.');
        }

        DB::transaction(function () use ($shipment, $order) {
            $feeAdmin = round(((float) $order->subtotal_produk) * self::feePercent() / 100, 2);
            $saldoPenjual = ((float) $order->subtotal_produk) - $feeAdmin;

            $sellerWallet = Wallet::firstOrCreate(
                ['user_id' => $order->peternak_id],
                ['id' => Str::uuid()->toString(), 'balance' => 0]
            );
            $sellerWallet->increment('balance', $saldoPenjual);

            $this->recordTransaction(
                (string) $order->peternak_id,
                'income',
                $saldoPenjual,
                "Penjualan produk COD #" . ($order->order_number ?? $order->id)
            );

            PlatformRevenue::create([
                'id' => Str::uuid()->toString(),
                'source' => 'transaction_fee',
                'order_id' => $order->id,
                'user_id' => $order->peternak_id,
                'amount' => $feeAdmin,
            ]);

            $courierUserId = $shipment->logistikProfile->user_id ?? null;
            if ($courierUserId && (float) $order->ongkir > 0) {
                $courierWallet = Wallet::firstOrCreate(
                    ['user_id' => $courierUserId],
                    ['id' => Str::uuid()->toString(), 'balance' => 0]
                );
                $courierWallet->increment('balance', (float) $order->ongkir);

                $this->recordTransaction(
                    (string) $courierUserId,
                    'income',
                    (float) $order->ongkir,
                    "Ongkos kirim pesanan COD #" . ($order->order_number ?? $order->id)
                );
            }

            $shipment->update(['cod_deposit_status' => 'selesai']);
        });
    }

    /**
     * Admin mencatat bahwa peringatan sudah dikirim ke kurir yang telat menyetor COD.
     */
    public function warnLateCodDeposit(Shipment $shipment): void
    {
        if ($shipment->cod_deposit_status !== 'menunggu_setor') {
            throw new \Exception('Pengiriman ini sudah tidak dalam status menunggu setoran.');
        }

        $shipment->update(['cod_warned_at' => now()]);
    }

    /**
     * Cek apakah kurir sudah boleh disuspend.
     */
    public function isEligibleForCodSuspend(Shipment $shipment): bool
    {
        return $shipment->cod_deposit_status === 'menunggu_setor'
            && $shipment->cod_warned_at !== null
            && $shipment->cod_warned_at->diffInHours(now()) >= 24;
    }
}