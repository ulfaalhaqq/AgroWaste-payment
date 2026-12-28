"use client";

import React from "react";
import { ExternalLink, FileImage, X } from "lucide-react";
import {
  MIN_WITHDRAWAL,
  Withdrawal,
  formatDate,
  formatRupiah,
  withdrawalStatusInfo,
} from "./walletHelpers";

interface WithdrawalDetailModalProps {
  withdrawal: Withdrawal | null;
  onClose: () => void;
}

export function WithdrawalDetailModal({
  withdrawal,
  onClose,
}: WithdrawalDetailModalProps) {
  if (!withdrawal) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-seller-surfacewhite w-full max-w-lg rounded-2xl border border-seller-hairline overflow-hidden animate-fade-in flex flex-col max-h-[92vh] shadow-xl"
      >
        <div className="p-4 sm:p-5 border-b border-seller-hairline flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-base text-seller-textprimary">
              Detail Penarikan Saldo
            </h3>
            <p className="text-[11px] text-seller-textsecondary mt-0.5">
              Diajukan {formatDate(withdrawal.created_at)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-seller-textsecondary hover:text-seller-textprimary hover:bg-seller-warmbg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex items-center justify-between bg-[#F9F8F6] border border-seller-hairline rounded-xl px-4 py-3">
            <div>
              <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block">
                Status Penarikan
              </span>
              {withdrawal.processed_at && (
                <span className="text-[11px] text-seller-textsecondary">
                  Diproses: {formatDate(withdrawal.processed_at)}
                </span>
              )}
            </div>
            <span
              className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${
                withdrawalStatusInfo(withdrawal.status).cls
              }`}
            >
              {withdrawalStatusInfo(withdrawal.status).label}
            </span>
          </div>

          <div className="border border-seller-hairline rounded-xl divide-y divide-seller-hairline text-xs">
            <div className="px-4 py-2.5 flex items-center justify-between">
              <span className="text-seller-textsecondary">Nominal Diajukan</span>
              <span className="font-bold text-seller-textprimary font-tabular">
                {formatRupiah(withdrawal.amount)}
              </span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between">
              <span className="text-seller-textsecondary">Biaya Admin</span>
              <span className="font-semibold text-seller-textprimary font-tabular">
                {Number(withdrawal.fee) > 0
                  ? formatRupiah(withdrawal.fee)
                  : "Gratis (Rp 0)"}
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between bg-seller-primary-light/30">
              <span className="font-bold text-seller-textprimary">
                Total Diterima
              </span>
              <span className="font-bold text-sm text-seller-semgreen font-tabular">
                {formatRupiah(withdrawal.net_amount)}
              </span>
            </div>
          </div>

          <div className="border border-seller-hairline rounded-xl p-4 space-y-1.5 text-xs">
            <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block">
              Rekening Tujuan
            </span>
            <div className="font-bold text-sm text-seller-textprimary">
              {withdrawal.bank_name}
            </div>
            <div className="text-seller-textsecondary font-tabular">
              {withdrawal.bank_account_number} · a.n.{" "}
              <span className="font-semibold text-seller-textprimary">
                {withdrawal.bank_account_name}
              </span>
            </div>
          </div>

          {withdrawal.admin_note && (
            <div
              className={`rounded-xl p-3.5 border text-xs ${
                withdrawal.status === "ditolak"
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-[#F9F8F6] border-seller-hairline text-seller-textprimary"
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider block mb-1 opacity-75">
                Catatan Admin
              </span>
              <p className="leading-relaxed">{withdrawal.admin_note}</p>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider">
                Bukti Transfer dari Admin
              </span>
              {withdrawal.transfer_proof_url && (
                <a
                  href={withdrawal.transfer_proof_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-seller-primary hover:underline"
                >
                  Buka Ukuran Penuh
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {withdrawal.transfer_proof_url ? (
              <div className="border border-seller-hairline rounded-xl overflow-hidden bg-[#F9F8F6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withdrawal.transfer_proof_url}
                  alt="Bukti Transfer Admin"
                  className="w-full max-h-80 object-contain mx-auto"
                />
              </div>
            ) : (
              <div className="border border-dashed border-seller-hairline rounded-xl p-6 text-center bg-[#F9F8F6]/60">
                <FileImage className="w-7 h-7 text-seller-textsecondary/50 mx-auto mb-2" />
                <p className="text-xs font-semibold text-seller-textprimary">
                  {withdrawal.status === "selesai"
                    ? "Foto bukti transfer belum tersedia"
                    : withdrawal.status === "ditolak"
                      ? "Tidak ada bukti transfer karena penarikan ditolak"
                      : "Bukti transfer akan tampil setelah admin menyelesaikan transfer"}
                </p>
                <p className="text-[11px] text-seller-textsecondary mt-0.5">
                  {withdrawal.status === "selesai"
                    ? "Transaksi ini diproses sebelum fitur unggah bukti transfer diaktifkan."
                    : "Admin akan mengunggah bukti transfer saat menyetujui penarikan."}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-seller-hairline flex justify-end bg-[#F9F8F6] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

interface WithdrawFormModalProps {
  isOpen: boolean;
  balance: number;
  withdrawalCountThisMonth: number;
  isNextWithdrawalFree: boolean;
  estimatedFee: number;
  amount: string;
  setAmount: (v: string) => void;
  bankName: string;
  setBankName: (v: string) => void;
  bankAccountNumber: string;
  setBankAccountNumber: (v: string) => void;
  bankAccountName: string;
  setBankAccountName: (v: string) => void;
  formError: string | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

export function WithdrawFormModal({
  isOpen,
  balance,
  withdrawalCountThisMonth,
  isNextWithdrawalFree,
  estimatedFee,
  amount,
  setAmount,
  bankName,
  setBankName,
  bankAccountNumber,
  setBankAccountNumber,
  bankAccountName,
  setBankAccountName,
  formError,
  submitting,
  onClose,
  onSubmit,
}: WithdrawFormModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-seller-surfacewhite w-full max-w-md rounded-2xl border border-seller-hairline overflow-hidden animate-fade-in flex flex-col max-h-[92vh]">
        <div className="p-4 border-b border-seller-hairline flex justify-between items-center shrink-0">
          <h3 className="font-bold text-seller-textprimary">Tarik Saldo</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div>
            <h4 className="text-sm font-bold text-seller-textprimary mb-1.5">
              Penarikan Saldo
            </h4>
            <p className="text-xs text-seller-textsecondary leading-relaxed">
              Minimal penarikan Rp 20.000. Penarikan pertama tiap bulan gratis,
              penarikan berikutnya dikenakan biaya admin Rp 2.500. Jeda minimal
              24 jam antar penarikan.
            </p>
          </div>

          <div
            className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between ${
              isNextWithdrawalFree
                ? "bg-emerald-50 text-seller-semgreen border border-emerald-100"
                : "bg-amber-50 text-amber-700 border border-amber-100"
            }`}
          >
            <span>
              {isNextWithdrawalFree
                ? "Penarikan ini GRATIS (penarikan ke-1 bulan ini)"
                : `Penarikan ke-${withdrawalCountThisMonth + 1} bulan ini`}
            </span>
            <span className="font-tabular">
              {isNextWithdrawalFree ? "Rp 0" : `Biaya ${formatRupiah(estimatedFee)}`}
            </span>
          </div>

          {formError && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
              Nominal Penarikan
            </label>
            <input
              type="number"
              min={MIN_WITHDRAWAL}
              placeholder="Minimal Rp 20.000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
            />
            <p className="text-[10px] text-seller-textsecondary mt-1">
              Saldo tersedia: {formatRupiah(balance)}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
              Nama Bank
            </label>
            <input
              type="text"
              placeholder="Contoh: BCA, Mandiri, BRI"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
              Nomor Rekening
            </label>
            <input
              type="text"
              placeholder="1234567890"
              value={bankAccountNumber}
              onChange={(e) => setBankAccountNumber(e.target.value)}
              className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
              Nama Pemilik Rekening
            </label>
            <input
              type="text"
              placeholder="Sesuai buku tabungan"
              value={bankAccountName}
              onChange={(e) => setBankAccountName(e.target.value)}
              className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
            />
          </div>
        </div>

        <div className="p-4 border-t border-seller-hairline flex justify-end gap-3 bg-[#F9F8F6] shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 text-xs font-bold text-seller-textsecondary hover:text-seller-textprimary transition-colors disabled:opacity-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting}
            className="px-4 py-2 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Mengajukan..." : "Ajukan Penarikan"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface WithdrawSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WithdrawSuccessModal({
  isOpen,
  onClose,
}: WithdrawSuccessModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-seller-surfacewhite w-full max-w-sm rounded-3xl border border-seller-hairline overflow-hidden p-8 text-center space-y-4 animate-fade-in shadow-xl">
        <div className="w-16 h-16 bg-seller-primary-light text-seller-primary rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-seller-textprimary">
            Pengajuan Terkirim
          </h3>
          <p className="text-sm text-seller-textsecondary mt-2 leading-relaxed">
            Permintaan penarikan Anda sedang menunggu persetujuan admin. Proses
            ini biasanya memakan waktu hingga 1x24 jam.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full mt-6 py-3 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-xl text-sm font-bold transition-colors cursor-pointer"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}