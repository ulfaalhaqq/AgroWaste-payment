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
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch">
      {/* Saldo Tersedia */}
      <div className="col-span-2 bg-courier-primary rounded-2xl p-4 sm:p-5 text-white relative overflow-hidden shadow-md shadow-courier-primary/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="absolute -bottom-8 -right-8 w-36 h-36 bg-white opacity-5 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col justify-between gap-3 relative min-w-0">
          <div>
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-white/75 uppercase tracking-wider mb-1">
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              Saldo Tersedia
            </span>
            <span className="text-2xl sm:text-3xl font-bold tracking-tight block truncate">
              {loading ? "..." : formatRupiah(balance)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenWithdraw}
            className="self-start px-4 py-2 bg-white text-courier-primary rounded-xl font-bold text-xs shadow-sm hover:bg-gray-50 transition-colors"
          >
            Tarik Saldo
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 sm:min-w-[155px] relative">
          <div className="bg-white/10 rounded-xl px-3 py-2 flex flex-col justify-center">
            <span className="text-[9px] font-bold text-white/70 uppercase tracking-wider leading-tight">
              Penarikan bulan ini
            </span>
            <span className="text-sm sm:text-base font-bold mt-0.5">
              {withdrawalCountThisMonth}x
            </span>
          </div>
          <div className="bg-white/10 rounded-xl px-3 py-2 flex flex-col justify-center">
            <span className="text-[9px] font-bold text-white/70 uppercase tracking-wider leading-tight">
              Biaya berikutnya
            </span>
            <span className="text-sm sm:text-base font-bold mt-0.5">
              {isNextWithdrawalFree ? "Gratis" : formatRupiah(estimatedFee)}
            </span>
          </div>
        </div>
      </div>

      {/* Perlu Disetor */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-4 flex flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider leading-tight">
            Perlu Disetor
          </span>
          <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-3.5 h-3.5" />
          </div>
        </div>

        <div>
          <div className="text-3xl sm:text-4xl font-bold text-courier-textprimary leading-none">
            {loading ? "..." : waitingList.length}
          </div>
          <div className="text-[11px] text-courier-textsecondary mt-1.5 truncate">
            Total {formatRupiah(sumCodTotal(waitingList))}
          </div>
          {nearestInfo && nearestDeadline ? (
            <div
              className={`text-[10px] font-bold mt-1 truncate ${
                nearestInfo.late ? "text-red-600" : "text-amber-700"
              }`}
            >
              {nearestInfo.text}
            </div>
          ) : (
            <div className="text-[10px] text-courier-textsecondary mt-1 truncate">
              Tidak ada tanggungan
            </div>
          )}
        </div>
      </div>

      {/* Menunggu Verifikasi */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-4 flex flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider leading-tight">
            Menunggu Verifikasi
          </span>
          <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
        </div>

        <div>
          <div className="text-3xl sm:text-4xl font-bold text-courier-textprimary leading-none">
            {loading ? "..." : verifyingList.length}
          </div>
          <div className="text-[11px] text-courier-textsecondary mt-1.5 truncate">
            Total {formatRupiah(sumCodTotal(verifyingList))}
          </div>
          <div className="text-[10px] text-courier-textsecondary mt-1 truncate">
            Dicek admin sebelum cair
          </div>
        </div>
      </div>
    </div>
  );
}