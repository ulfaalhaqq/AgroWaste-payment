"use client";

import React from "react";
import Link from "next/link";
import { DashboardStats, formatRupiah } from "./overviewHelpers";

interface OverviewStatsCardsProps {
  loading: boolean;
  stats: DashboardStats | null;
  totalPendapatan: number;
  totalKgTerjual: number;
  walletBalance: number;
}

export function OverviewStatsCards({
  loading,
  stats,
  totalPendapatan,
  totalKgTerjual,
  walletBalance,
}: OverviewStatsCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-seller-surfacewhite border border-seller-hairline p-4 sm:p-6 rounded-2xl animate-pulse"
          >
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-[#EAE6E1] mb-3 sm:mb-4" />
            <div className="h-3 w-24 bg-[#EAE6E1] rounded mb-2" />
            <div className="h-7 w-32 bg-[#EAE6E1] rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Pendapatan Bersih + Saldo Bisa Ditarik */}
      <div className="bg-seller-primary border border-seller-primary p-4 sm:p-6 rounded-2xl flex flex-col justify-between gap-3 sm:gap-4 min-w-0 group shadow-lg shadow-seller-primary/20 transition-colors">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-white/15 text-white flex items-center justify-center group-hover:bg-white/25 transition-colors">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider block mb-0.5">
              PENDAPATAN BERSIH
            </span>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-tabular break-words">
              {formatRupiah(totalPendapatan)}
            </h3>
          </div>
        </div>

        <Link
          href="/seller/wallet"
          className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white rounded-xl hover:bg-gray-50 transition-colors group/wallet"
        >
          <div className="min-w-0 flex-1">
            <span className="text-[9px] font-bold text-seller-textsecondary uppercase tracking-wider block">
              Saldo Bisa Ditarik
            </span>
            <span className="text-xs sm:text-sm font-bold text-seller-primary font-tabular block">
              {formatRupiah(walletBalance)}
            </span>
          </div>
          <svg
            className="w-4 h-4 text-seller-primary shrink-0 group-hover/wallet:translate-x-0.5 transition-transform"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </Link>
      </div>

      {/* Volume Terjual */}
      <div className="bg-seller-surfacewhite border border-seller-hairline p-4 sm:p-6 rounded-2xl flex sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-3 min-w-0 group transition-colors hover:border-seller-primary/20">
        <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-100 transition-colors">
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
        </div>
        <div className="flex-1 sm:flex-initial min-w-0">
          <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-0.5 sm:mb-1">
            VOLUME TERJUAL
          </span>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-seller-textprimary font-tabular">
            {`${totalKgTerjual.toLocaleString("id-ID")} kg`}
          </h3>
        </div>
      </div>

      {/* Pesanan Baru */}
      <div className="bg-seller-surfacewhite border border-seller-hairline p-4 sm:p-6 rounded-2xl flex sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-3 min-w-0 group transition-colors hover:border-seller-primary/20 relative">
        {stats && stats.pesanan_baru > 0 && (
          <span className="sm:absolute sm:top-3 sm:right-3 order-last sm:order-none text-[10px] font-bold text-white bg-seller-semgreen px-2.5 py-0.5 rounded-full shrink-0">
            {stats.pesanan_baru} Baru
          </span>
        )}
        <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-seller-primary-light text-seller-primary flex items-center justify-center group-hover:bg-seller-primary/20 transition-colors">
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
        </div>
        <div className="flex-1 sm:flex-initial min-w-0">
          <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-0.5 sm:mb-1">
            PESANAN BARU
          </span>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-seller-textprimary">
            {stats ? `${stats.pesanan_baru} Pesanan` : "—"}
          </h3>
        </div>
      </div>

      {/* Total Produk */}
      <div className="bg-seller-surfacewhite border border-seller-hairline p-4 sm:p-6 rounded-2xl flex sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-3 min-w-0 group transition-colors hover:border-seller-primary/20">
        <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
            />
          </svg>
        </div>
        <div className="flex-1 sm:flex-initial min-w-0">
          <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-0.5 sm:mb-1">
            TOTAL PRODUK
          </span>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-seller-textprimary">
            {stats ? `${stats.total_produk} Produk` : "—"}
          </h3>
        </div>
      </div>
    </div>
  );
}