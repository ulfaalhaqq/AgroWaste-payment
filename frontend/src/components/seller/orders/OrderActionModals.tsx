"use client";

import React from "react";
import { getProductImageUrl } from "@/lib/api";
import {
  Order,
  formatRupiah,
  paymentMethodLabel,
} from "./orderHelpers";

interface OrderActionModalsProps {
  confirmingOrder: Order | null;
  rejectingOrder: Order | null;
  rejectionReason: string;
  setRejectionReason: (v: string) => void;
  processingId: string | null;
  actionError: string | null;
  onCloseConfirm: () => void;
  onCloseReject: () => void;
  onConfirm: (order: Order) => void;
  onReject: (order: Order, reason: string) => void;
}

export function OrderActionModals({
  confirmingOrder,
  rejectingOrder,
  rejectionReason,
  setRejectionReason,
  processingId,
  actionError,
  onCloseConfirm,
  onCloseReject,
  onConfirm,
  onReject,
}: OrderActionModalsProps) {
  return (
    <>
      {confirmingOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-seller-surfacewhite w-full max-w-sm rounded-2xl border border-seller-hairline overflow-hidden animate-fade-in shadow-xl">
            <div className="p-4 border-b border-seller-hairline flex justify-between items-center">
              <h3 className="font-bold text-seller-textprimary">
                Terima Pesanan
              </h3>
              <button
                onClick={onCloseConfirm}
                className="text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-seller-textsecondary leading-relaxed">
                Apakah Anda yakin ingin menerima dan memproses pesanan{" "}
                <span className="font-bold text-seller-textprimary">
                  #
                  {confirmingOrder.order_number ??
                    confirmingOrder.id.slice(0, 8).toUpperCase()}
                </span>
                ?
              </p>
              <div className="p-3.5 bg-seller-warmbg border border-seller-hairline rounded-xl space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-seller-textsecondary">Pembayaran</span>
                  <span className="font-bold text-seller-textprimary">
                    {paymentMethodLabel(confirmingOrder.metode_pembayaran)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-seller-textsecondary">
                    Pendapatan Produk
                  </span>
                  <span className="font-bold text-seller-semgreen font-tabular">
                    {formatRupiah(
                      confirmingOrder.subtotal_produk !== undefined &&
                        confirmingOrder.ongkir !== undefined
                        ? Number(confirmingOrder.subtotal_produk)
                        : Number(confirmingOrder.total_price),
                    )}
                  </span>
                </div>
              </div>

              {confirmingOrder.metode_pembayaran === "manual" &&
                confirmingOrder.payment?.proof && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block uppercase">
                      Bukti Transfer Manual
                    </span>
                    <a
                      href={getProductImageUrl(
                        confirmingOrder.payment.proof.image_path,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl overflow-hidden border border-seller-hairline hover:opacity-90 transition-opacity"
                    >
                      <img
                        src={getProductImageUrl(
                          confirmingOrder.payment.proof.image_path,
                        )}
                        alt="Bukti Pembayaran"
                        className="w-full h-32 object-cover"
                      />
                    </a>
                    <p className="text-[10px] text-seller-textsecondary text-center">
                      Klik gambar untuk mengecek ukuran penuh
                    </p>
                  </div>
                )}

              {actionError && (
                <p className="text-xs text-red-600 font-semibold">
                  {actionError}
                </p>
              )}
            </div>
            <div className="p-4 border-t border-seller-hairline flex justify-end gap-3 bg-[#F9F8F6]">
              <button
                onClick={onCloseConfirm}
                className="px-4 py-2 text-xs font-bold text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => onConfirm(confirmingOrder)}
                disabled={processingId === confirmingOrder.id}
                className="px-4 py-2 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {processingId === confirmingOrder.id
                  ? "Memproses..."
                  : "Konfirmasi Terima"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectingOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-seller-surfacewhite w-full max-w-sm rounded-2xl border border-seller-hairline overflow-hidden animate-fade-in shadow-xl">
            <div className="p-4 border-b border-seller-hairline flex justify-between items-center">
              <h3 className="font-bold text-seller-textprimary">
                Tolak Pesanan
              </h3>
              <button
                onClick={onCloseReject}
                className="text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-seller-textsecondary">
                Masukkan alasan penolakan untuk pesanan{" "}
                <span className="font-bold text-seller-textprimary">
                  #
                  {rejectingOrder.order_number ??
                    rejectingOrder.id.slice(0, 8).toUpperCase()}
                </span>
                .
              </p>
              <textarea
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Mis: Stok habis, produk tidak tersedia saat ini."
                className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary resize-none"
              />
              {actionError && (
                <p className="text-xs text-red-600 font-semibold">
                  {actionError}
                </p>
              )}
            </div>
            <div className="p-4 border-t border-seller-hairline flex justify-end gap-3 bg-[#F9F8F6]">
              <button
                onClick={onCloseReject}
                className="px-4 py-2 text-xs font-bold text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => onReject(rejectingOrder, rejectionReason)}
                disabled={
                  processingId === rejectingOrder.id || !rejectionReason.trim()
                }
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {processingId === rejectingOrder.id
                  ? "Memproses..."
                  : "Konfirmasi Tolak"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}