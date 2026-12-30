"use client";

import React from "react";
import { CheckCircle, Clock, XCircle } from "lucide-react";
import { formatRupiah } from "./manualPaymentTypes";

interface ManualPaymentStatsGridProps {
  loading: boolean;
  toCheckCount: number;
  toCheckTotal: number;
  noProofCount: number;
  noProofTotal: number;
  confirmedCount: number;
  confirmedTotal: number;
}

export function ManualPaymentStatsGrid({
  loading,
  toCheckCount,
  toCheckTotal,
  noProofCount,
  noProofTotal,
  confirmedCount,
  confirmedTotal,
}: ManualPaymentStatsGridProps) {
  const cards = [
    {
      label: "Perlu Dicek",
      count: toCheckCount,
      sub: `${formatRupiah(toCheckTotal)} menunggu verifikasi`,
      iconWrap: "bg-blue-50 text-blue-600",
      icon: <Clock className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    {
      label: "Belum Ada Bukti",
      count: noProofCount,
      sub: `${formatRupiah(noProofTotal)} belum diunggah buktinya`,
      iconWrap: "bg-amber-50 text-amber-600",
      icon: <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    {
      label: "Sudah Dikonfirmasi",
      count: confirmedCount,
      sub: `${formatRupiah(confirmedTotal)} total terkonfirmasi`,
      iconWrap: "bg-emerald-50 text-emerald-600",
      icon: <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex items-start justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-admin-textsecondary">
              {card.label}
            </p>
            <p className="text-2xl font-bold text-admin-textprimary font-tabular mt-1">
              {loading ? "..." : card.count}
            </p>
            <p className="text-[11px] text-admin-textsecondary mt-1 truncate">
              {loading ? "Memuat..." : card.sub}
            </p>
          </div>
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconWrap}`}
          >
            {card.icon}
          </div>
        </div>
      ))}
    </div>
  );
}