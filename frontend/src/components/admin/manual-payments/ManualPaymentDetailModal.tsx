"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle, X } from "lucide-react";
import { getProductImageUrl } from "@/lib/api";
import {
  formatDateTime,
  formatRupiah,
  getProof,
  hasProof,
  isWaiting,
  orderStatusInfo,
  type ManualOrder,
} from "./manualPaymentTypes";

interface ManualPaymentDetailModalProps {
  order: ManualOrder | null;
  processing: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function ManualPaymentDetailModal({
  order,
  processing,
  error,
  onClose,
  onConfirm,
}: ManualPaymentDetailModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !order) return null;

  const { label, cls, dot } = orderStatusInfo(order);
  const orderNo = order.order_number ?? order.id.slice(0, 8).toUpperCase();
  const proof = getProof(order);
  const proofUrl = proof?.image_path
    ? getProductImageUrl(proof.image_path)
    : null;
  const canConfirm = isWaiting(order) && hasProof(order);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={() => !processing && onClose()}
    >
      <div
        className="bg-admin-surfacewhite w-full max-w-lg rounded-2xl border border-admin-hairline shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-admin-hairline flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-admin-textprimary">
              Detail Transfer #{orderNo}
            </h3>
            <p className="text-[11px] text-admin-textsecondary">
              Dipesan {formatDateTime(order.created_at)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="p-1.5 rounded-lg hover:bg-admin-warmbg text-admin-textsecondary cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="p-4 rounded-xl bg-[#F9F8F6] border border-admin-hairline space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-admin-textsecondary">Status</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${cls}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                {label}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-admin-textsecondary">Nominal</span>
              <span className="font-bold text-admin-primary font-tabular text-sm">
                {formatRupiah(order.total_price)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-admin-textsecondary">Pembeli</span>
              <span className="font-semibold text-admin-textprimary">
                {order.user?.name ?? "-"}
                {order.user?.phone ? ` (${order.user.phone})` : ""}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-admin-textsecondary">Penjual</span>
              <span className="font-semibold text-admin-textprimary">
                {order.peternak?.name ?? "-"}
              </span>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-admin-textsecondary mb-2">
              Bukti Transfer
            </p>
            {proofUrl ? (
              <>
                <a
                  href={proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl overflow-hidden border border-admin-hairline hover:opacity-95 transition-opacity bg-black/5"
                >
                  <img
                    src={proofUrl}
                    alt={`Bukti transfer ${orderNo}`}
                    className="w-full max-h-64 object-contain"
                  />
                </a>
                <p className="text-[10px] text-admin-textsecondary text-center mt-1.5">
                  {proof?.created_at
                    ? `Diunggah ${formatDateTime(proof.created_at)} · `
                    : ""}
                  Klik gambar untuk membuka ukuran penuh
                </p>
              </>
            ) : (
              <div className="h-32 rounded-xl border border-dashed border-admin-hairline bg-[#F9F8F6] flex items-center justify-center text-xs text-admin-textsecondary">
                Pembeli belum mengunggah bukti transfer.
              </div>
            )}
          </div>

          {canConfirm && (
            <p className="text-xs text-admin-textsecondary leading-relaxed">
              Pastikan dana sudah masuk ke rekening admin dan sesuai nominal di
              atas. Jika bukti tidak sesuai, cukup tutup modal ini dan biarkan
              pesanan tetap menunggu pembayaran.
            </p>
          )}

          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
              {error}
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-admin-hairline bg-[#F9F8F6] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="px-4 py-2 rounded-xl bg-white border border-admin-hairline text-admin-textprimary text-xs font-bold hover:bg-admin-warmbg cursor-pointer disabled:opacity-50"
          >
            {canConfirm ? "Batal" : "Tutup"}
          </button>
          {canConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={processing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-admin-primary hover:opacity-90 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              {processing ? "Memproses..." : "Ya, Dana Sudah Masuk"}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}