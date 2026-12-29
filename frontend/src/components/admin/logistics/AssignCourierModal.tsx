"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  calculateDistanceKm,
  type Courier,
  type Order,
} from "./logisticsTypes";

interface AssignCourierModalProps {
  order: Order | null;
  isChangeMode: boolean;
  couriers: Courier[];
  selectedCourierId: string;
  onSelectCourier: (id: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function AssignCourierModal({
  order,
  isChangeMode,
  couriers,
  selectedCourierId,
  onSelectCourier,
  onClose,
  onConfirm,
}: AssignCourierModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sortedCouriers = useMemo(() => {
    if (!order)
      return couriers.map((c) => ({ courier: c, distanceKm: null }));

    const sellerLat = order.peternak?.peternak_profile?.lat;
    const sellerLng = order.peternak?.peternak_profile?.lng;

    const list = couriers.map((c) => ({
      courier: c,
      distanceKm: calculateDistanceKm(sellerLat, sellerLng, c.lat, c.lng),
    }));

    list.sort((a, b) => {
      if (a.distanceKm === null && b.distanceKm === null) return 0;
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm;
    });

    return list;
  }, [couriers, order]);

  if (!mounted || !order) return null;

  const orderNumber =
    order.order_number ?? "AW-" + order.id.substring(0, 8).toUpperCase();

  return createPortal(
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999] p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-admin-surfacewhite w-full max-w-md rounded-2xl border border-admin-hairline overflow-hidden shadow-xl p-6 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h3 className="text-lg font-bold text-admin-textprimary">
            {isChangeMode ? "Ubah Kurir Logistik" : "Tugaskan Kurir Logistik"}
          </h3>
          <p className="text-xs text-admin-textsecondary mt-1 leading-relaxed">
            {isChangeMode
              ? "Pilih mitra logistik pengganti untuk melanjutkan pengiriman pesanan "
              : "Pilih mitra logistik terdaftar untuk menjemput komoditas limbah pesanan "}
            <span className="font-semibold text-admin-textprimary">
              {orderNumber}
            </span>
            .
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold text-admin-textsecondary">
                Pilih Kurir (Urut Terdekat dari Penjual)
              </label>
              <span className="text-[10px] text-emerald-700 bg-emerald-50 font-extrabold px-2 py-0.5 rounded border border-emerald-200">
                Auto GIS Jarak Terdekat
              </span>
            </div>

            {couriers.length === 0 ? (
              <div className="p-3 border border-admin-hairline rounded-xl text-xs text-admin-semred bg-red-50">
                Tidak ada kurir yang aktif. Harap daftarkan mitra logistik baru
                terlebih dahulu.
              </div>
            ) : (
              <div className="relative">
                <select
                  value={selectedCourierId}
                  onChange={(e) => onSelectCourier(e.target.value)}
                  className="appearance-none w-full pl-4 pr-10 py-2.5 bg-admin-warmbg hover:bg-admin-warmbg/80 border border-black/15 rounded-xl text-sm text-admin-textprimary focus:outline-none focus:ring-2 focus:ring-admin-primary/15 focus:border-admin-primary font-medium cursor-pointer transition-all"
                >
                  {sortedCouriers.map((item, idx) => {
                    const c = item.courier;
                    const isClosest = idx === 0 && item.distanceKm !== null;
                    const distText =
                      item.distanceKm !== null
                        ? `${item.distanceKm} km`
                        : "GPS belum diset";
                    const label = `${c.company_name ?? c.user.name} (${c.vehicle_plate ?? "Tanpa Plat"}) — ${distText}${isClosest ? " [Terdekat]" : ""}`;
                    return (
                      <option key={c.id} value={c.id}>
                        {label}
                      </option>
                    );
                  })}
                </select>
                <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-admin-textsecondary">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </span>
              </div>
            )}
          </div>

          <div className="p-4 bg-admin-warmbg/50 rounded-xl space-y-2 border border-admin-hairline text-xs text-admin-textsecondary">
            <div className="flex justify-between gap-2">
              <span className="shrink-0">Alamat Pengiriman:</span>
              <span className="font-bold text-admin-textprimary text-right truncate">
                {order.alamat_pengiriman ?? "Ambil di Peternakan"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Total Berat:</span>
              <span className="font-bold text-admin-textprimary font-tabular">
                {Number(order.quantity_kg).toLocaleString("id-ID")} kg
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-bold text-admin-textsecondary bg-admin-surfacewhite border border-admin-hairline rounded-xl hover:bg-admin-warmbg transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={couriers.length === 0 || !selectedCourierId}
            onClick={onConfirm}
            className={`px-5 py-2.5 text-xs font-bold text-white disabled:bg-admin-textsecondary disabled:cursor-not-allowed rounded-xl transition-colors shadow-md cursor-pointer ${
              isChangeMode
                ? "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                : "bg-admin-primary hover:bg-admin-primary-hover shadow-admin-primary/20"
            }`}
          >
            {isChangeMode ? "Simpan Perubahan Kurir" : "Konfirmasi Penugasan"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}