"use client";

import React, { useState } from "react";
import { apiFetch } from "@/lib/api";
import { Withdrawal } from "@/types/wallet";
import {
  formatRupiah,
  MIN_WITHDRAWAL,
  WITHDRAWAL_COOLDOWN_HOURS,
} from "@/utils/walletHelpers";

interface WithdrawModalProps {
  isOpen: boolean;
  balance: number;
  lastWithdrawal: Withdrawal | null;
  withdrawalCountThisMonth: number;
  isNextWithdrawalFree: boolean;
  estimatedFee: number;
  onClose: () => void;
  onSuccess: () => void;
}

export function WithdrawModal({
  isOpen,
  balance,
  lastWithdrawal,
  withdrawalCountThisMonth,
  isNextWithdrawalFree,
  estimatedFee,
  onClose,
  onSuccess,
}: WithdrawModalProps) {
  const [amount, setAmount] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setAmount("");
    setBankName("");
    setBankAccountNumber("");
    setBankAccountName("");
    setFormError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    setFormError(null);

    if (!amount || !bankName || !bankAccountNumber || !bankAccountName) {
      setFormError("Semua kolom wajib diisi.");
      return;
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setFormError("Masukkan nominal penarikan yang valid.");
      return;
    }
    if (numericAmount < MIN_WITHDRAWAL) {
      setFormError(`Minimal penarikan adalah ${formatRupiah(MIN_WITHDRAWAL)}.`);
      return;
    }
    if (numericAmount > balance) {
      setFormError(
        `Saldo Anda tidak mencukupi. Saldo tersedia: ${formatRupiah(balance)}.`,
      );
      return;
    }

    if (lastWithdrawal) {
      const hoursSinceLast =
        (Date.now() - new Date(lastWithdrawal.created_at).getTime()) /
        (1000 * 60 * 60);
      if (hoursSinceLast < WITHDRAWAL_COOLDOWN_HOURS) {
        const remaining = Math.ceil(WITHDRAWAL_COOLDOWN_HOURS - hoursSinceLast);
        setFormError(
          `Anda baru bisa menarik saldo lagi dalam ${remaining} jam (jeda minimal 24 jam antar penarikan).`,
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/wallet/withdraw", {
        method: "POST",
        body: JSON.stringify({
          amount: numericAmount,
          bank_name: bankName,
          bank_account_number: bankAccountNumber,
          bank_account_name: bankAccountName,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setFormError(json.message ?? "Gagal mengajukan penarikan.");
        return;
      }

      resetForm();
      onSuccess();
    } catch {
      setFormError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full px-3 py-2 bg-courier-warmbg border border-courier-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-courier-primary text-courier-textprimary";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-courier-surfacewhite w-full max-w-md rounded-2xl border border-courier-hairline overflow-hidden animate-fade-in flex flex-col max-h-[92vh]">
        <div className="p-4 border-b border-courier-hairline flex justify-between items-center shrink-0">
          <h3 className="font-bold text-courier-textprimary">Tarik Saldo</h3>
          <button
            onClick={handleClose}
            className="text-courier-textsecondary hover:text-courier-textprimary"
          >
            ✕
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <p className="text-xs text-courier-textsecondary leading-relaxed">
            Minimal penarikan Rp 20.000. Penarikan pertama tiap bulan gratis,
            penarikan berikutnya dikenakan biaya admin Rp 2.500. Jeda minimal 24
            jam antar penarikan.
          </p>

          <div
            className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between ${
              isNextWithdrawalFree
                ? "bg-emerald-50 text-green-700 border border-emerald-100"
                : "bg-amber-50 text-amber-700 border border-amber-100"
            }`}
          >
            <span>
              {isNextWithdrawalFree
                ? "Penarikan ini GRATIS (penarikan ke-1 bulan ini)"
                : `Penarikan ke-${withdrawalCountThisMonth + 1} bulan ini`}
            </span>
            <span>
              {isNextWithdrawalFree
                ? "Rp 0"
                : `Biaya ${formatRupiah(estimatedFee)}`}
            </span>
          </div>

          {formError && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-courier-textsecondary mb-1">
              Nominal Penarikan
            </label>
            <input
              type="number"
              min={MIN_WITHDRAWAL}
              placeholder="Minimal Rp 20.000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={inputCls}
            />
            <p className="text-[10px] text-courier-textsecondary mt-1">
              Saldo tersedia: {formatRupiah(balance)}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-courier-textsecondary mb-1">
              Nama Bank
            </label>
            <input
              type="text"
              placeholder="Contoh: BCA, Mandiri, BRI"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-courier-textsecondary mb-1">
              Nomor Rekening
            </label>
            <input
              type="text"
              placeholder="1234567890"
              value={bankAccountNumber}
              onChange={(e) => setBankAccountNumber(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-courier-textsecondary mb-1">
              Nama Pemilik Rekening
            </label>
            <input
              type="text"
              placeholder="Sesuai buku tabungan"
              value={bankAccountName}
              onChange={(e) => setBankAccountName(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="p-4 border-t border-courier-hairline flex justify-end gap-3 bg-[#F9F8F6] shrink-0">
          <button
            onClick={handleClose}
            disabled={submitting}
            className="px-4 py-2 text-xs font-bold text-courier-textsecondary hover:text-courier-textprimary disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-4 py-2 bg-courier-primary hover:bg-green-800 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60"
          >
            {submitting ? "Mengajukan..." : "Ajukan Penarikan"}
          </button>
        </div>
      </div>
    </div>
  );
}