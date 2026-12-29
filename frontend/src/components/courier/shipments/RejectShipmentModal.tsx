"use client";

import React from "react";

interface RejectShipmentModalProps {
  pendingRejectId: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

export function RejectShipmentModal({
  pendingRejectId,
  isSubmitting,
  onClose,
  onConfirm,
}: RejectShipmentModalProps) {
  if (!pendingRejectId) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-courier-surfacewhite w-full max-w-sm rounded-3xl border border-courier-hairline overflow-hidden p-6 text-center space-y-4 animate-fade-in shadow-xl"
      >
        <h3 className="text-lg font-bold text-courier-textprimary">
          Tolak Tugas Pengiriman?
        </h3>
        <p className="text-xs text-courier-textsecondary leading-relaxed">
          Pesanan ini akan otomatis dialihkan ke kurir aktif terdekat
          berikutnya. Jika tidak ada kurir lain yang tersedia, pesanan akan
          dikembalikan ke admin.
        </p>

        <div className="flex gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(pendingRejectId)}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors shadow-md shadow-red-600/20 disabled:opacity-50"
          >
            {isSubmitting ? "Memproses..." : "Ya, Tolak Tugas"}
          </button>
        </div>
      </div>
    </div>
  );
}