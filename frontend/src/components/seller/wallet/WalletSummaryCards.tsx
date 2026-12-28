"use client";

import React from "react";
import { CheckCircle, Clock, Wallet } from "lucide-react";
import { formatRupiah } from "./walletHelpers";

interface WalletSummaryCardsProps {
  loading: boolean;
  balance: number;
  withdrawalCountThisMonth: number;
  isNextWithdrawalFree: boolean;
  estimatedFee: number;
  inProgressCount: number;
  inProgressTotal: number;
  doneCount: number;
  doneTotal: number;
  onOpenWithdraw: () => void;
}

export function WalletSummaryCards({
  loading,
  balance,
  withdrawalCountThisMonth,
  isNextWithdrawalFree,
  estimatedFee,
  inProgressCount,
  inProgressTotal,
  doneCount,
  doneTotal,
  onOpenWithdraw,
}: WalletSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
      {/* Kartu Saldo (2 kolom) */}
      <div className="sm:col-span-2 bg-seller-primary rounded-2xl p-5 sm:p-6 text-white relative overflow-hidden shadow-md shadow-seller-primary/15 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        {/* Kiri: Saldo & Tombol Tarik */}
        <div className="flex flex-col justify-between gap-4 relative z-10 min-w-0">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white/80 uppercase tracking-wider mb-1">
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              Saldo Tersedia
            </span>
            <span className="text-2xl sm:text-[28px] font-extrabold tracking-tight font-tabular block leading-tight">
              {loading ? "..." : formatRupiah(balance)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenWithdraw}
            className="w-full sm:w-auto sm:self-start px-4 py-2 bg-white text-seller-primary rounded-full font-bold text-xs shadow-sm hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Tarik Saldo
          </button>
        </div>

        {/* Kanan: 2 Kotak Info Ringkas */}
        <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 sm:w-[170px] relative z-10 shrink-0">
          <div className="bg-white/15 backdrop-blur-xs rounded-xl px-4 py-2.5">
            <span className="text-[9.5px] font-bold text-white/80 uppercase tracking-wider block">
              Penarikan Bulan Ini
            </span>
            <span className="text-base sm:text-lg font-extrabold font-tabular block mt-0.5 leading-tight">
              {withdrawalCountThisMonth}x
            </span>
          </div>

          <div className="bg-white/15 backdrop-blur-xs rounded-xl px-4 py-2.5">
            <span className="text-[9.5px] font-bold text-white/80 uppercase tracking-wider block">
              Biaya Berikutnya
            </span>
            <span className="text-base sm:text-lg font-extrabold font-tabular block mt-0.5 leading-tight">
              {isNextWithdrawalFree ? "Gratis" : formatRupiah(estimatedFee)}
            </span>
          </div>
        </div>
      </div>

      {/* Sedang Diproses */}
      <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl p-5 flex flex-col justify-between shadow-2xs min-h-[168px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-bold text-seller-textsecondary uppercase tracking-wider leading-tight">
            Sedang Diproses
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="my-auto py-3">
          <div className="text-4xl font-extrabold text-seller-textprimary font-tabular leading-none">
            {loading ? "..." : inProgressCount}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-seller-textsecondary font-tabular">
            Total {formatRupiah(inProgressTotal)}
          </div>
          <div className="text-[11px] text-seller-textsecondary/80 mt-0.5">
            Menunggu transfer admin
          </div>
        </div>
      </div>

      {/* Total Diterima */}
      <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl p-5 flex flex-col justify-between shadow-2xs min-h-[168px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-bold text-seller-textsecondary uppercase tracking-wider leading-tight">
            Total Diterima
          </span>
          <div className="w-8 h-8 rounded-xl bg-seller-primary-light text-seller-semgreen flex items-center justify-center shrink-0">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>

        <div className="my-auto py-3">
          <div className="text-4xl font-extrabold text-seller-textprimary font-tabular leading-none">
            {loading ? "..." : doneCount}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-seller-textsecondary font-tabular">
            Total {formatRupiah(doneTotal)}
          </div>
          <div className="text-[11px] text-seller-textsecondary/80 mt-0.5">
            Sudah masuk ke rekening
          </div>
        </div>
      </div>
    </div>
  );
}