<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Str;

class OrderService
{
    public function __construct(
        protected PaymentService $paymentService,
        protected WalletService $walletService,
    ) {
    }

    public function createOrder(array $data, User $user): Order
    {
        $pembeli = $user->buyerProfile;

        if (!$pembeli) {
            throw new \Exception('Profil pembeli tidak ditemukan.');
        }

        $product = Product::find($data['product_id']);

        if (!$product) {
            throw new \Exception('Produk tidak ditemukan.');
        }

        // 1. Cek stok tersedia
        if ((float) $product->stock_kg <= 0) {
            throw new \Exception('Stok produk sedang habis.');
        }

        // 2. Cek minimal order
        if ($data['quantity_kg'] < $product->min_order_kg) {
            throw new \Exception("Jumlah pesanan di bawah batas minimal ({$product->min_order_kg} kg).");
        }

        // 3. Cek ketersediaan stok
        if ($data['quantity_kg'] > $product->stock_kg) {
            throw new \Exception("Stok tidak mencukupi. Sisa stok: {$product->stock_kg} kg.");
        }

        // 4. Hitung total harga otomatis
        $totalPrice = $product->price * $data['quantity_kg'];

        // 5. Buat pesanan
        $order = Order::create([
            'id' => Str::uuid()->toString(),
            'buyer_profile_id' => $pembeli->id,
            'product_id' => $product->id,
            'quantity_kg' => $data['quantity_kg'],
            'total_price' => $totalPrice,
            'delivery_address' => $data['delivery_address'],
            'status' => 'pending',
        ]);

        // 6. Potong stok produk
        $product->decrement('stock_kg', $data['quantity_kg']);

        return $order;
    }

    /**
     * Memproses checkout dari keranjang belanja
     */
    public function checkout(array $data)
    {
        // Gunakan DB Transaction agar aman (jika error, semua data di-rollback)
        return \Illuminate\Support\Facades\DB::transaction(function () use ($data) {
            $userId = \Illuminate\Support\Facades\Auth::id();

            // 1. Ambil data keranjang
            $cartItems = \App\Models\CartItem::with('product.peternakProfile')->where('user_id', $userId)->get();

            if ($cartItems->isEmpty()) {
                throw new \Exception('Keranjang belanja kosong.');
            }

            // 2. Kunci & validasi stok seluruh item sebelum membuat Order
            $lockedProducts = [];
            foreach ($cartItems as $item) {
                $lockedProduct = \App\Models\Product::lockForUpdate()->find($item->product_id);
                if (
                    !$lockedProduct
                    || (float) $lockedProduct->stock_kg <= 0
                    || (float) $lockedProduct->stock_kg < (float) $item->quantity_kg
                ) {
                    $productName = $item->product->name ?? 'produk';
                    throw new \Exception("Stok untuk {$productName} tidak mencukupi atau sudah habis.");
                }
                $lockedProducts[$item->product_id] = $lockedProduct;
            }

            $orderNumber = 'AGW-' . date('Y') . '-' . strtoupper(\Illuminate\Support\Str::random(5));
            $totalQuantity = 0;
            $subtotalProduk = 0;

            $ongkir = $data['metode_pengiriman'] === 'logistik'
                ? (float) ($data['ongkir'] ?? 0)
                : 0;

            // 3. Buat data Order utama
            $order = \App\Models\Order::create([
                'id' => \Illuminate\Support\Str::uuid()->toString(),
                'order_number' => $orderNumber,
                'user_id' => $userId,
                'peternak_id' => $cartItems->first()->product->peternakProfile->user_id,
                'status' => 'menunggu_pembayaran',
                'metode_pengiriman' => $data['metode_pengiriman'],
                'metode_pembayaran' => $data['metode_pembayaran'],
                'alamat_pengiriman' => $data['alamat_pengiriman'] ?? null,
                'total_price' => 0,
                'subtotal_produk' => 0,
                'ongkir' => $ongkir,
                'quantity_kg' => 0,
            ]);

            // 4. Pindahkan item keranjang ke order_items & kurangi stok
            foreach ($cartItems as $item) {
                $lockedProduct = $lockedProducts[$item->product_id];
                $price = (float) $lockedProduct->price;
                $subtotal = $price * (float) $item->quantity_kg;

                $subtotalProduk += $subtotal;
                $totalQuantity += (float) $item->quantity_kg;

                \App\Models\OrderItem::create([
                    'id' => \Illuminate\Support\Str::uuid()->toString(),
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'quantity_kg' => $item->quantity_kg,
                    'price_per_kg' => $price,
                ]);

                $lockedProduct->decrement('stock_kg', $item->quantity_kg);
            }

            // Update total harga & total berat di tabel order.
            $order->update([
                'subtotal_produk' => $subtotalProduk,
                'total_price' => $subtotalProduk + $ongkir,
                'quantity_kg' => $totalQuantity,
            ]);

            // 5. Kosongkan keranjang setelah sukses
            \App\Models\CartItem::where('user_id', $userId)->delete();

            // Kirim notifikasi ke Peternak
            app(\App\Services\NotificationService::class)->send(
                $order->peternak_id,
                'ORDER_BARU',
                'Pesanan Baru Masuk!',
                "Ada pesanan baru dengan nomor: {$order->order_number}"
            );

            if ($order->metode_pembayaran === 'wallet') {
                $buyerWallet = \App\Models\Wallet::where('user_id', $userId)->first();

                if (!$buyerWallet || $buyerWallet->balance < $order->total_price) {
                    throw new \Exception('Saldo wallet tidak mencukupi untuk pesanan ini.');
                }

                $buyerWallet->decrement('balance', $order->total_price);

                $this->walletService->recordTransaction(
                    (string) $userId,
                    'payment',
                    (float) $order->total_price,
                    "Pembayaran pesanan #{$order->order_number} via Saldo Wallet"
                );

                \App\Models\Payment::create([
                    'id' => \Illuminate\Support\Str::uuid()->toString(),
                    'order_id' => $order->id,
                    'amount' => $order->total_price,
                    'payment_method' => 'wallet',
                    'status' => 'sukses',
                ]);

                $order->update(['status' => 'menunggu_konfirmasi']);
            }

            return $order;
        });
    }

    /**
     * Peternak: Terima atau Tolak Pesanan
     */
    public function processOrderBySeller(string $orderId, string $status, ?string $reason = null)
    {
        $order = \App\Models\Order::with('payment.proof')->findOrFail($orderId);

        $isCod = $order->metode_pembayaran === 'cod';
        $isLogistik = $order->metode_pengiriman === 'logistik';
        $hasManualProof = $order->metode_pembayaran === 'manual' && $order->payment?->proof !== null;

        $allowedInitialStatuses = ($isCod || $hasManualProof)
            ? ['menunggu_pembayaran', 'menunggu_konfirmasi']
            : ['menunggu_konfirmasi'];

        $allowedFrom = [
            'dikonfirmasi' => $allowedInitialStatuses,
            'ditolak' => $allowedInitialStatuses,
            'dikirim' => $isLogistik ? ['dikonfirmasi'] : [],
        ];

        if (!isset($allowedFrom[$status]) || !in_array($order->status, $allowedFrom[$status], true)) {
            throw new \Exception(
                "Tidak dapat mengubah status pesanan dari \"{$order->status}\" menjadi \"{$status}\"."
            );
        }

        $order->update([
            'status' => $status,
            'rejection_reason' => $reason
        ]);

        if ($status === 'dikonfirmasi' && in_array($order->metode_pembayaran, ['midtrans', 'manual', 'wallet'])) {
            if ($order->metode_pembayaran === 'manual' && $order->payment && $order->payment->status !== 'sukses') {
                $order->payment->update(['status' => 'sukses']);
            }
            $this->paymentService->creditSellerWallet($order);
        }

        if ($status === 'ditolak' && in_array($order->metode_pembayaran, ['midtrans', 'manual', 'wallet'])) {
            $payment = $order->payment;
            if ($payment && $payment->status === 'sukses') {
                $this->paymentService->refundBuyerWallet($order);
            }
        }

        if (($status === 'dikonfirmasi' || $status === 'dikirim') && $order->metode_pengiriman === 'logistik') {
            $shipment = \App\Models\Shipment::where('order_id', $order->id)->first();
            if (!$shipment) {
                $courierProfile = $this->findNearestCourier($order);
                if ($courierProfile) {
                    \App\Models\Shipment::create([
                        'id' => \Illuminate\Support\Str::uuid()->toString(),
                        'order_id' => $order->id,
                        'logistik_profile_id' => $courierProfile->id,
                        'status' => $status === 'dikirim' ? 'sedang_berjalan' : 'dijadwalkan',
                    ]);
                }
            } else {
                if ($status === 'dikirim' && $shipment->status === 'dijadwalkan') {
                    $shipment->update(['status' => 'sedang_berjalan']);
                }
            }
        }

        $type = $status === 'dikonfirmasi' ? 'ORDER_DIKONFIRMASI' : ($status === 'dikirim' ? 'PENGIRIMAN_UPDATE' : 'ORDER_DITOLAK');
        $msg = $status === 'dikonfirmasi' ? 'Hore! Pesananmu sedang diproses oleh peternak.' : ($status === 'dikirim' ? 'Pesananmu dalam perjalanan pengiriman.' : "Maaf, pesanan ditolak dengan alasan: {$reason}");

        app(\App\Services\NotificationService::class)->send($order->user_id, $type, 'Status Pesanan Diperbarui', $msg);

        return $order;
    }

    /**
     * Pembeli: Konfirmasi Terima Barang
     */
    public function completeOrder(string $orderId)
    {
        $order = \App\Models\Order::findOrFail($orderId);

        $isPickup = $order->metode_pengiriman !== 'logistik';
        $validStatuses = $isPickup ? ['dikonfirmasi', 'dikirim'] : ['dikirim'];

        if (!in_array($order->status, $validStatuses, true)) {
            $label = implode(' atau ', $validStatuses);
            throw new \Exception("Pesanan belum dalam status \"{$label}\", tidak dapat diselesaikan.");
        }

        \Illuminate\Support\Facades\DB::transaction(function () use ($order) {
            $order->update(['status' => 'selesai']);

            if ($order->metode_pembayaran === 'cod') {
                $shipment = $order->shipment;

                if ($shipment) {
                    $shipment->update([
                        'cod_deposit_status' => 'menunggu_setor',
                        'cod_deadline' => now()->addDay(),
                    ]);
                } else {
                    $this->paymentService->chargeCodPickupFee($order);
                }
            } else {
                $this->paymentService->creditCourierWallet($order);
            }
        });

        app(\App\Services\NotificationService::class)->send(
            $order->peternak_id,
            'ORDER_SELESAI',
            'Pesanan Selesai',
            "Pembeli telah menerima pesanan {$order->order_number}. Dana siap dicairkan!"
        );

        return $order;
    }

    /**
     * Cari kurir aktif terdekat dari lokasi peternak (rumus Haversine).
     * Fallback ke kurir pertama jika koordinat GPS peternak/kurir belum lengkap.
     */
    private function findNearestCourier(Order $order): ?\App\Models\LogistikProfile
    {
        $order->loadMissing('peternak.peternakProfile');
        $seller = $order->peternak?->peternakProfile;

        if ($seller && $seller->lat !== null && $seller->lng !== null) {
            $couriers = \App\Models\LogistikProfile::whereNotNull('lat')
                ->whereNotNull('lng')
                ->get();

            if ($couriers->isNotEmpty()) {
                return $couriers->sortBy(function ($courier) use ($seller) {
                    return $this->haversineKm(
                        (float) $seller->lat,
                        (float) $seller->lng,
                        (float) $courier->lat,
                        (float) $courier->lng
                    );
                })->first();
            }
        }

        return \App\Models\LogistikProfile::first();
    }

    /**
     * Hitung jarak antar dua titik koordinat dalam kilometer.
     */
    private function haversineKm(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadiusKm = 6371.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);

        $a = sin($dLat / 2) * sin($dLat / 2)
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2))
            * sin($dLng / 2) * sin($dLng / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return $earthRadiusKm * $c;
    }
}