"use client";

import React, { useState } from "react";
import { isOngoingStatus } from "@/utils/shipmentPageHelpers";

interface UpdateStatusModalProps {
  pendingUpdate: { id: string; status: string } | null;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (id: string, status: string, notes: string) => void;
}

export function UpdateStatusModal({
  pendingUpdate,
  isSubmitting,
  onClose,
  onConfirm,
}: UpdateStatusModalProps) {
  const [notes, setNotes] = useState("");

  if (!pendingUpdate) return null;

  const isStartingDelivery = isOngoingStatus(pendingUpdate.status);

  const handleConfirm = () => {
    onConfirm(pendingUpdate.id, pendingUpdate.status, notes);
    setNotes("");
  };

  const handleCancel = () => {
    setNotes("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-courier-surfacewhite w-full max-w-sm rounded-3xl border border-courier-hairline overflow-hidden p-6 text-center space-y-4 animate-fade-in shadow-xl">
        <h3 className="text-lg font-bold text-courier-textprimary">
          {isStartingDelivery ? "Mulai Pengantaran" : "Pengantaran Selesai"}
        </h3>
        <p className="text-xs text-courier-textsecondary leading-relaxed">
          {isStartingDelivery
            ? 'Beri catatan pelacakan tambahan saat mulai berangkat (misal: "Barang sudah dimuat di pickup").'
            : 'Beri catatan serah terima pesanan (misal: "Diterima oleh Bpk. Ahmad di kebun").'}
        </p>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            isStartingDelivery
              ? "Contoh: Barang sudah dimuat di pickup (opsional)..."
              : "Contoh: Diterima langsung oleh pembeli (opsional)..."
          }
          rows={3}
          className="w-full px-3.5 py-2.5 bg-courier-warmbg border border-courier-hairline rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-courier-primary resize-none text-courier-textprimary"
        />
        <div className="flex gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className={`flex-1 px-4 py-2.5 text-white rounded-xl text-xs font-bold transition-colors shadow-md disabled:opacity-50 ${
              isStartingDelivery
                ? "bg-courier-primary hover:opacity-90 shadow-courier-primary/20"
                : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
            }`}
          >
            {isSubmitting
              ? "Memproses..."
              : isStartingDelivery
                ? "Mulai Kirim"
                : "Konfirmasi Sampai"}
          </button>
        </div>
      </div>
    </div>
  );
}