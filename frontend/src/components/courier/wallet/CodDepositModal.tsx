"use client";

import React, { useState } from "react";
import { apiFetch } from "@/lib/api";
import { AdminBank, CodShipment } from "@/types/wallet";
import { formatRupiah, MAX_PROOF_BYTES } from "@/utils/walletHelpers";

interface CodDepositModalProps {
  target: CodShipment | null;
  adminBank: AdminBank | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function CodDepositModal({
  target,
  adminBank,
  onClose,
  onSuccess,
}: CodDepositModalProps) {
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [depositing, setDepositing] = useState(false);
  const [depositError, setDepositError] = useState<string | null>(null);

  if (!target) return null;

  const handleClose = () => {
    setProofFile(null);
    setDepositError(null);
    onClose();
  };

  const handleUploadProof = async () => {
    setDepositError(null);

    if (!proofFile) {
      setDepositError("Pilih foto bukti setoran terlebih dahulu.");
      return;
    }
    if (proofFile.size > MAX_PROOF_BYTES) {
      setDepositError("Ukuran foto maksimal 2 MB.");
      return;
    }

    setDepositing(true);
    try {
      const formData = new FormData();
      formData.append("proof_image", proofFile);

      const res = await apiFetch(`/logistik/shipments/${target.id}/cod-proof`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        setDepositError(
          json?.message ?? "Gagal mengunggah bukti setoran. Coba lagi.",
        );
        return;
      }

      setProofFile(null);
      setDepositError(null);
      onSuccess();
    } catch {
      setDepositError("Tidak dapat terhubung ke server.");
    } finally {
      setDepositing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-courier-surfacewhite w-full max-w-md rounded-2xl border border-courier-hairline overflow-hidden animate-fade-in">
        <div className="p-4 border-b border-courier-hairline flex justify-between items-center">
          <h3 className="font-bold text-courier-textprimary">
            Unggah Bukti Setoran COD
          </h3>
          <button
            onClick={handleClose}
            disabled={depositing}
            className="text-courier-textsecondary hover:text-courier-textprimary"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-courier-warmbg/50 border border-courier-hairline px-4 py-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-courier-textsecondary">Pesanan</span>
              <span className="font-bold text-courier-textprimary">
                #
                {target.order?.order_number ??
                  target.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-courier-textsecondary">Nominal disetor</span>
              <span className="font-bold text-courier-textprimary">
                {formatRupiah(target.order?.total_price ?? 0)}
              </span>
            </div>
            {adminBank && (
              <div className="flex justify-between gap-3">
                <span className="text-courier-textsecondary">
                  Rekening admin
                </span>
                <span className="font-bold text-courier-textprimary text-right">
                  {adminBank.bank_name} {adminBank.account_number}
                  <br />
                  <span className="font-normal">
                    a.n. {adminBank.account_name}
                  </span>
                </span>
              </div>
            )}
          </div>

          {depositError && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
              {depositError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-courier-textsecondary mb-1">
              Foto Bukti Transfer (maks. 2 MB)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-courier-primary/10 file:text-courier-primary hover:file:bg-courier-primary/20"
            />
            {proofFile && (
              <p className="text-xs text-courier-primary mt-2 font-semibold">
                File dipilih: {proofFile.name}
              </p>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-courier-hairline flex justify-end gap-3 bg-[#F9F8F6]">
          <button
            onClick={handleClose}
            disabled={depositing}
            className="px-4 py-2 text-xs font-bold text-courier-textsecondary hover:text-courier-textprimary disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={handleUploadProof}
            disabled={depositing}
            className="px-4 py-2 bg-courier-primary hover:bg-green-800 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60"
          >
            {depositing ? "Mengunggah..." : "Kirim Bukti"}
          </button>
        </div>
      </div>
    </div>
  );
}