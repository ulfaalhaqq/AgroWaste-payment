<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Shipment;
use Illuminate\Support\Facades\Auth;

class ShipmentService
{
    /**
     * Ambil semua jadwal pengiriman khusus untuk kurir yang sedang login
     */
    public function getShipmentsForLogistik()
    {
        $user = Auth::user();
        if (!$user) {
            return collect();
        }

        // 1. Otomatis buat LogistikProfile jika user role logistik belum memilikinya di DB
        $logistikProfile = $user->logistikProfile;
        if (!$logistikProfile && $user->role === 'logistik') {
            $logistikProfile = \App\Models\LogistikProfile::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'id'                => \Illuminate\Support\Str::uuid()->toString(),
                    'jenis_kendaraan'   => 'Motor',
                    'plat_nomor'        => 'N 1234 AGW',
                    'kapasitas_maks_kg' => 25,
                    'is_available'      => true,
                ]
            );
        }

        if (!$logistikProfile) {
            $logistikProfile = \App\Models\LogistikProfile::first();
        }

        $logistikProfileId = $logistikProfile ? $logistikProfile->id : null;

        // 2. Hubungkan semua pesanan ber-metode logistik ke daftar pengiriman kurir
        $logistikOrders = \App\Models\Order::with(['peternak.peternakProfile'])
            ->where('metode_pengiriman', 'logistik')
            ->whereIn('status', ['dikonfirmasi', 'dikirim', 'selesai'])
            ->get();

        foreach ($logistikOrders as $ord) {
            $shipment = \App\Models\Shipment::where('order_id', $ord->id)->first();
            if (!$shipment) {
                $closestCourier = self::findClosestCourierForOrder($ord);
                \App\Models\Shipment::create([
                    'id'                  => \Illuminate\Support\Str::uuid()->toString(),
                    'order_id'            => $ord->id,
                    'logistik_profile_id' => $closestCourier ? $closestCourier->id : $logistikProfileId,
                    'status'              => $ord->status === 'dikirim' ? 'sedang_berjalan' : ($ord->status === 'selesai' ? 'selesai' : 'dijadwalkan'),
                ]);
                if ($ord->status === 'dikonfirmasi') {
                    $ord->update(['status' => 'dikirim']);
                }
            } else if (!$shipment->logistik_profile_id) {
                $rejectedIds = is_array($shipment->rejected_courier_ids) ? $shipment->rejected_courier_ids : [];
                $closestCourier = self::findClosestCourierForOrder($ord, $rejectedIds);
                if ($closestCourier) {
                    $shipment->update(['logistik_profile_id' => $closestCourier->id]);
                    if ($ord->status === 'dikonfirmasi') {
                        $ord->update(['status' => 'dikirim']);
                    }
                }
            }
        }

        // 3. Ambil seluruh data pengiriman untuk kurir ini
        return Shipment::with([
            'order.items.product.peternakProfile',
            'order.user',
            'order.peternak.peternakProfile'
        ])
            ->where(function ($q) use ($logistikProfileId) {
                if ($logistikProfileId) {
                    $q->where('logistik_profile_id', $logistikProfileId)
                      ->orWhereNull('logistik_profile_id');
                }
            })
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /* Update status pengiriman */
    public function updateStatus(string $shipmentId, array $data): Shipment
    {
        $user = Auth::user();
        $logistikProfile = $user ? $user->logistikProfile : null;
        $logistikProfileId = $logistikProfile ? $logistikProfile->id : null;

        $shipmentQuery = Shipment::with('order');
        if ($logistikProfileId) {
            $shipmentQuery->where(function ($q) use ($logistikProfileId) {
                $q->where('logistik_profile_id', $logistikProfileId)
                  ->orWhereNull('logistik_profile_id');
            });
        }

        $shipment = $shipmentQuery->findOrFail($shipmentId);

        $shipment->update([
            'status'               => $data['status'],
            'tracking_notes'       => $data['tracking_notes'] ?? $shipment->tracking_notes,
            'logistik_profile_id'  => $logistikProfileId ?? $shipment->logistik_profile_id,
        ]);

        if ($shipment->order) {
            if ($data['status'] === 'selesai' || $data['status'] === 'terkirim') {
                $shipment->order->update(['status' => 'dikirim']);
            } else if ($data['status'] === 'sedang_berjalan' || $data['status'] === 'dalam_perjalanan') {
                $shipment->order->update(['status' => 'dikirim']);
            }

            app(\App\Services\NotificationService::class)->send(
                $shipment->order->user_id,
                'PENGIRIMAN_UPDATE',
                'Update Pengiriman',
                "Status paketmu sekarang: {$data['status']}."
            );
        }

        return $shipment;
    }

    /**
     * Kurir menolak tugas -> otomatis alihkan ke kurir aktif terdekat berikutnya.
     */
    public function rejectShipment(string $shipmentId): array
    {
        $user = Auth::user();
        $courierProfile = $user?->logistikProfile;

        if (!$courierProfile) {
            throw new \Exception('Profil kurir tidak ditemukan.');
        }

        $shipment = Shipment::with('order.peternak.peternakProfile')->findOrFail($shipmentId);

        if ((string) $shipment->logistik_profile_id !== (string) $courierProfile->id) {
            throw new \Exception('Anda tidak berhak menolak pengiriman ini.');
        }

        if ($shipment->status !== 'dijadwalkan') {
            throw new \Exception('Pengiriman hanya dapat ditolak saat status masih dijadwalkan.');
        }

        // Catat kurir ini ke daftar penolak
        $rejectedIds = is_array($shipment->rejected_courier_ids) ? $shipment->rejected_courier_ids : [];
        if (!in_array((string) $courierProfile->id, $rejectedIds, true)) {
            $rejectedIds[] = (string) $courierProfile->id;
        }

        // Cari kurir terdekat berikutnya yang belum menolak
        $nextCourier = self::findClosestCourierForOrder($shipment->order, $rejectedIds);

        if ($nextCourier) {
            $shipment->update([
                'logistik_profile_id'  => $nextCourier->id,
                'rejected_courier_ids' => $rejectedIds,
                'status'               => 'dijadwalkan',
            ]);

            return [
                'message'  => 'Tugas ditolak dan otomatis dialihkan ke kurir terdekat berikutnya.',
                'shipment' => $shipment->fresh(),
            ];
        }

        // Fallback: semua kurir sudah menolak -> kembalikan ke antrean admin
        $shipment->update([
            'logistik_profile_id'  => null,
            'rejected_courier_ids' => $rejectedIds,
        ]);

        return [
            'message'  => 'Tugas ditolak. Tidak ada kurir lain tersedia, pesanan dikembalikan ke admin.',
            'shipment' => $shipment->fresh(),
        ];
    }

    /**
     * Cari kurir logistik terdekat berdasarkan koordinat GPS.
     * Kurir yang belum mengisi lokasi (lat/lng kosong), sedang
     * disuspend, ATAU sudah menolak pesanan ini TIDAK dipilih.
     */
    public static function findClosestCourierForOrder($order, array $excludeCourierIds = [])
    {
        // Hanya kurir dengan lokasi terisi, akun tidak disuspend, dan belum menolak
        $query = \App\Models\LogistikProfile::with('user')
            ->whereNotNull('lat')
            ->whereNotNull('lng')
            ->whereHas('user', function ($q) {
                $q->where('is_suspended', false);
            });

        if (!empty($excludeCourierIds)) {
            $query->whereNotIn('id', $excludeCourierIds);
        }

        $couriers = $query->get();

        if ($couriers->isEmpty()) {
            return null;
        }

        $sellerLat = $order->peternak?->peternakProfile?->lat ?? null;
        $sellerLng = $order->peternak?->peternakProfile?->lng ?? null;

        if (is_null($sellerLat) || is_null($sellerLng)) {
            return null;
        }

        $nLat1 = (float) $sellerLat;
        $nLng1 = (float) $sellerLng;

        $bestCourier = null;
        $minDistance = null;

        foreach ($couriers as $c) {
            $nLat2 = (float) $c->lat;
            $nLng2 = (float) $c->lng;

            $dLat = deg2rad($nLat2 - $nLat1);
            $dLng = deg2rad($nLng2 - $nLng1);
            $a = sin($dLat / 2) * sin($dLat / 2) +
                 cos(deg2rad($nLat1)) * cos(deg2rad($nLat2)) *
                 sin($dLng / 2) * sin($dLng / 2);
            $dist = 6371 * 2 * atan2(sqrt($a), sqrt(1 - $a));

            if (is_null($minDistance) || $dist < $minDistance) {
                $minDistance = $dist;
                $bestCourier = $c;
            }
        }

        return $bestCourier;
    }
}