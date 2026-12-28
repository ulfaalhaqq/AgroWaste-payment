"use client";

import React from "react";

interface ImpactStatsCardsProps {
  totalSold: number;
  treesPlanted: number;
  carbonText: string;
  loading: boolean;
}

export function ImpactStatsCards({
  totalSold,
  treesPlanted,
  carbonText,
  loading,
}: ImpactStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {/* Total Limbah Terselamatkan */}
      <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl flex items-center justify-between relative overflow-hidden">
        <div className="absolute right-0 top-0 w-24 h-24 bg-seller-primary/5 rounded-bl-full -mr-4 -mt-4" />
        <div>
          <div className="text-seller-primary mb-3">
            <svg
              className="w-8 h-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
          </div>
          <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
            TOTAL LIMBAH TERSELAMATKAN
          </span>
          <h3 className="text-2xl font-bold text-seller-textprimary font-tabular">
            {loading ? "..." : `${totalSold.toLocaleString("id-ID")} kg`}
          </h3>
        </div>
      </div>

      {/* Kesetaraan Pohon */}
      <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl flex items-center justify-between relative overflow-hidden">
        <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full -mr-4 -mt-4" />
        <div>
          <div className="text-[#009A44] mb-3">
            <svg
              className="w-8 h-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </div>
          <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
            KESETARAAN POHON
          </span>
          <h3 className="text-2xl font-bold text-seller-textprimary font-tabular">
            {loading ? "..." : `${treesPlanted} Pohon`}
          </h3>
        </div>
      </div>

      {/* Pengurangan Karbon */}
      <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl flex items-center justify-between relative overflow-hidden">
        <div className="absolute right-0 top-0 w-24 h-24 bg-amber-500/5 rounded-bl-full -mr-4 -mt-4" />
        <div>
          <div className="text-amber-500 mb-3 font-bold text-xl flex items-baseline">
            <span>CO</span>
            <sub className="text-xs">2</sub>
            <span className="text-base font-medium">e</span>
          </div>
          <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
            PENGURANGAN KARBON
          </span>
          <h3 className="text-2xl font-bold text-seller-textprimary font-tabular">
            {loading ? "..." : carbonText}
          </h3>
        </div>
      </div>
    </div>
  );
}