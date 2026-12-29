"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  getOrderStatusBadge,
  type Order,
  type Shipment,
} from "./logisticsTypes";

interface LogisticsDetailModalProps {
  data: { order: Order; shipment?: Shipment } | null;
  onClose: () => void;
}

export function LogisticsDetailModal({
  data,
  onClose,
}: LogisticsDetailModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !data) return null;

  const { order, shipment } = data;
  const status = getOrderStatusBadge(order.status);
  const orderNumber =
    order.order_number ?? "AW-" + order.id.substring(0, 8).toUpperCase();

  const isCancelled =
    order.status === "dibatalkan" || order.status === "ditolak";
  const isPickup =
    !order.alamat_pengiriman ||
    order.alamat_pengiriman.toLowerCase().includes("ambil di peternakan");

  const courierName =
    shipment?.logistik_profile?.company_name ??
    shipment?.logistik_profile?.user?.name ??
    (isPickup
      ? "Ambil di Peternakan (Tanpa Kurir)"
      : isCancelled
        ? "- (Dibatalkan sebelum penugasan)"
        : "Belum Ditugaskan");

  return createPortal(
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999] p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-admin-surfacewhite w-full max-w-md rounded-2xl border border-admin-hairline overflow-hidden shadow-xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-admin-textprimary">
              Detail Pengiriman
            </h3>
            <p className="text-xs text-admin-textsecondary font-tabular mt-0.5">
              {orderNumber}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${status.cls}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
            {status.text}
          </span>
        </div>

        <div className="p-4 bg-admin-warmbg/60 rounded-xl border border-admin-hairline space-y-2.5 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-admin-textsecondary">Peternak (Penjual):</span>
            <span className="font-bold text-admin-textprimary text-right">
              {order.peternak?.peternak_profile?.nama_peternakan ??
                order.peternak?.name ??
                "Peternakan"}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-admin-textsecondary">Pembeli:</span>
            <span className="font-bold text-admin-textprimary text-right">
              {order.user?.name ?? "Pembeli"}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-admin-textsecondary">Kurir:</span>
            <span className="font-bold text-admin-textprimary text-right">
              {courierName}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-admin-textsecondary">Total Berat:</span>
            <span className="font-bold text-admin-textprimary font-tabular">
              {Number(order.quantity_kg).toLocaleString("id-ID")} kg
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-admin-textsecondary">Total Harga:</span>
            <span className="font-bold text-admin-primary font-tabular">
              Rp {Number(order.total_price).toLocaleString("id-ID")}
            </span>
          </div>
          <div className="pt-2 border-t border-admin-hairline">
            <span className="text-admin-textsecondary block mb-1">
              Alamat Pengiriman:
            </span>
            <span className="font-semibold text-admin-textprimary leading-relaxed">
              {order.alamat_pengiriman ?? "Ambil di Peternakan"}
            </span>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-admin-textprimary bg-admin-warmbg hover:bg-admin-hairline rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}