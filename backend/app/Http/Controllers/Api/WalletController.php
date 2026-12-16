<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Services\PaymentService;
use App\Http\Controllers\Controller;
use App\Models\Withdrawal;
use App\Services\WalletService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Shipment;

class WalletController extends Controller
{
    public function __construct(
        protected WalletService $walletService,
        protected PaymentService $paymentService,
    ) {
    }

    /**
     * Lihat saldo & riwayat penarikan milik user yang sedang login
     * (dipakai oleh peternak maupun kurir).
     */
    public function show(): JsonResponse
    {
        $user = Auth::user();

        $withdrawals = Withdrawal::where('user_id', $user->id)
            ->latest('created_at')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'balance' => $this->walletService->getBalance($user),
                'withdrawals' => $withdrawals,
            ],
        ]);
    }

    /**
     * Lihat riwayat transaksi/mutasi wallet milik user yang sedang login.
     */
    public function transactions(Request $request): JsonResponse
    {
        try {
            $user = Auth::user();

            if (class_exists(\App\Models\WalletTransaction::class)) {
                $transactions = \App\Models\WalletTransaction::where('user_id', $user->id)
                    ->latest()
                    ->get();
            } else {
                $transactions = [];
            }

            return response()->json([
                'success' => true,
                'data' => $transactions,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil riwayat transaksi: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Ajukan penarikan saldo.
     */
    public function requestWithdrawal(Request $request): JsonResponse
    {
        $request->validate([
            'amount' => ['required', 'numeric', 'min:1'],
            'bank_name' => ['required', 'string', 'max:100'],
            'bank_account_number' => ['required', 'string', 'max:50'],
            'bank_account_name' => ['required', 'string', 'max:100'],
        ]);

        try {
            $withdrawal = $this->walletService->requestWithdrawal(
                Auth::user(),
                (float) $request->amount,
                $request->bank_name,
                $request->bank_account_number,
                $request->bank_account_name,
            );

            return response()->json([
                'success' => true,
                'message' => 'Permintaan penarikan berhasil diajukan.',
                'data' => $withdrawal,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * [Admin] Lihat semua permintaan penarikan dari seluruh user.
     */
    public function adminIndex(): JsonResponse
    {
        $withdrawals = Withdrawal::with('user')
            ->latest('created_at')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $withdrawals,
        ]);
    }

    /**
     * [Admin] Proses (selesaikan/tolak) permintaan penarikan.
     */
    public function adminProcess(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'status'         => ['required', 'string', 'in:selesai,ditolak'],
            'admin_note'     => ['nullable', 'string', 'max:255'],
            'transfer_proof' => ['required_if:status,selesai', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'transfer_proof.required_if' => 'Bukti transfer wajib diunggah jika penarikan disetujui.',
            'transfer_proof.image'       => 'File bukti transfer harus berupa gambar.',
            'transfer_proof.max'         => 'Ukuran gambar bukti transfer maksimal 2MB.',
        ]);

        try {
            $proofPath = null;
            if ($request->hasFile('transfer_proof')) {
                $proofPath = $request->file('transfer_proof')->store('withdrawal_proofs', 'public');
            }

            $withdrawal = $this->walletService->processWithdrawal(
                $id,
                $request->status,
                $request->admin_note,
                $proofPath,
            );

            return response()->json([
                'success' => true,
                'message' => 'Status penarikan berhasil diperbarui.',
                'data'    => $withdrawal,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * [Kurir] Upload bukti setoran cash COD ke rekening admin.
     */
    public function uploadCodProof(Request $request, string $shipmentId): JsonResponse
    {
        $request->validate(['proof_image' => 'required|image|max:2048']);

        $shipment = Shipment::findOrFail($shipmentId);
        $path = $request->file('proof_image')->store('cod_proofs', 'public');

        try {
            $this->walletService->uploadCodProof($shipment, $path);
            return response()->json(['success' => true, 'message' => 'Bukti setoran berhasil diunggah.']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    /**
     * [Admin] Konfirmasi setoran COD dari kurir, kredit wallet peternak & kurir.
     */
    public function confirmCodSettlement(string $shipmentId): JsonResponse
    {
        $shipment = Shipment::with('order', 'logistikProfile')->findOrFail($shipmentId);

        try {
            $this->walletService->confirmCodSettlement($shipment);
            return response()->json(['success' => true, 'message' => 'Setoran COD berhasil dikonfirmasi.']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function warnLateCodDeposit(string $shipmentId): JsonResponse
    {
        $shipment = Shipment::findOrFail($shipmentId);
        try {
            $this->walletService->warnLateCodDeposit($shipment);
            return response()->json(['success' => true, 'message' => 'Peringatan berhasil dikirim.']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    /**
     * Generate Snap Token untuk top up saldo wallet.
     */
    public function requestTopUp(Request $request): JsonResponse
    {
        $request->validate(['amount' => 'required|numeric|min:10000']);

        $snapToken = $this->paymentService->getTopUpSnapToken(
            $request->user(),
            (float) $request->amount
        );

        return response()->json([
            'success' => true,
            'data' => ['snap_token' => $snapToken],
        ]);
    }
}   