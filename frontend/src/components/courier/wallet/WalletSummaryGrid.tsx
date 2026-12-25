"use client";

import React from "react";
import { Clock, ShieldCheck, Wallet } from "lucide-react";
import { CodShipment } from "@/types/wallet";
import {
  deadlineInfo,
  formatRupiah,
  sumCodTotal,
} from "@/utils/walletHelpers";

interface WalletSummaryGridProps {
  loading: boolean;
  balance: number;
  withdrawalCountThisMonth: number;
  isNextWithdrawalFree: boolean;
  estimatedFee: number;
  waitingList: CodShipment[];
  verifyingList: CodShipment[];
  onOpenWithdraw: () => void;
}

export function WalletSummaryGrid({
  loading,
  balance,
  withdrawalCountThisMonth,
  isNextWithdrawalFree,
  estimatedFee,
  waitingList,
  verifyingList,
  onOpenWithdraw,
}: WalletSummaryGridProps) {
  const nearestDeadline = waitingList
    .filter((s) => s.cod_deadline)
    .sort(
      (a, b) =>
        new Date(a.cod_deadline as string).getTime() -
        new Date(b.cod_deadline as string).getTime(),
    )[0];
  const nearestInfo = nearestDeadline
    ? deadlineInfo(nearestDeadline.cod_deadline)
    : null;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Saldo */}
      <div className="col-span-2 bg-courier-primary rounded-2xl p-6 text-white relative overflow-hidden shadow-lg shadow-courier-primary/20 flex flex-col sm:flex-row sm:items-stretch justify-between gap-6">
        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white opacity-5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col justify-between gap-5 relative">
          <div>
            <span className="flex items-center gap-2 text-xs font-bold text-white/70 uppercase tracking-wider mb-2">
              <Wallet className="w-4 h-4" />
              Saldo Tersedia
            </span>
            <span className="text-4xl xl:text-5xl font-bold tracking-tight block">
              {loading ? "..." : formatRupiah(balance)}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenWithdraw}
            className="self-start px-6 py-3 bg-white text-courier-primary rounded-xl font-bold text-sm shadow-sm hover:bg-gray-50 transition-colors"
          >
            Tarik Saldo
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-1 gap-3 sm:min-w-[180px] relative">
          <div className="bg-white/10 rounded-xl px-4 py-3 flex flex-col justify-center">
            <span className="text-[10px] font-bold text-white/70 uppercase tracking-wider">
              Penarikan bulan ini
            </span>
            <span className="text-lg font-bold">
              {withdrawalCountThisMonth}x
            </span>
          </div>
          <div className="bg-white/10 rounded-xl px-4 py-3 flex flex-col justify-center">
            <span className="text-[10px] font-bold text-white/70 uppercase tracking-wider">
              Biaya penarikan berikutnya
            </span>
            <span className="text-lg font-bold">
              {isNextWithdrawalFree ? "Gratis" : formatRupiah(estimatedFee)}
            </span>
          </div>
        </div>
      </div>

      {/* Perlu disetor */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider">
            Perlu Disetor
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-3xl font-bold text-courier-textprimary">
            {loading ? "..." : waitingList.length}
          </div>
          <div className="text-xs text-courier-textsecondary mt-1">
            Total {formatRupiah(sumCodTotal(waitingList))}
          </div>
          {nearestInfo && nearestDeadline && (
            <div
              className={`text-[11px] font-bold mt-1.5 ${nearestInfo.late ? "text-red-600" : "text-amber-700"}`}
            >
              Tenggat terdekat: {nearestInfo.text}
            </div>
          )}
        </div>
      </div>

      {/* Menunggu verifikasi */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider">
            Menunggu Verifikasi
          </span>
          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-3xl font-bold text-courier-textprimary">
            {loading ? "..." : verifyingList.length}
          </div>
          <div className="text-xs text-courier-textsecondary mt-1">
            Total {formatRupiah(sumCodTotal(verifyingList))}
          </div>
          <div className="text-[11px] text-courier-textsecondary mt-1.5">
            Dicek admin sebelum dana cair
          </div>
        </div>
      </div>
    </div>
  );
}