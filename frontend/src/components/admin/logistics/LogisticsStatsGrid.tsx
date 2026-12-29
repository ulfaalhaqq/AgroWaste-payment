"use client";

import React from "react";

interface LogisticsStatsGridProps {
  loading: boolean;
  totalShipments: number;
  sedangKirim: number;
  terkirim: number;
  masalah: number;
}

export function LogisticsStatsGrid({
  loading,
  totalShipments,
  sedangKirim,
  terkirim,
  masalah,
}: LogisticsStatsGridProps) {
  const stats = [
    {
      label: "Total Pengiriman",
      value: totalShipments,
      valueCls: "text-admin-textprimary",
      iconWrap: "bg-admin-primary-light text-admin-primary",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
        />
      ),
    },
    {
      label: "Sedang Dikirim",
      value: sedangKirim,
      valueCls: "text-admin-textprimary",
      iconWrap: "bg-blue-50 text-blue-500",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
        />
      ),
    },
    {
      label: "Terkirim",
      value: terkirim,
      valueCls: "text-admin-semgreen",
      iconWrap: "bg-admin-semgreen/10 text-admin-semgreen",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5 13l4 4L19 7"
        />
      ),
    },
    {
      label: "Masalah / Batal",
      value: masalah,
      valueCls: "text-admin-semred",
      iconWrap: "bg-red-50 text-admin-semred",
      icon: (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((item) => (
        <div
          key={item.label}
          className="bg-admin-surfacewhite border border-admin-hairline rounded-xl sm:rounded-2xl px-3.5 py-3 sm:px-5 sm:py-4 flex items-center gap-3 sm:gap-4"
        >
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconWrap}`}
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              {item.icon}
            </svg>
          </div>
          <div className="min-w-0">
            <div
              className={`text-xl sm:text-2xl font-bold font-tabular leading-tight ${item.valueCls}`}
            >
              {loading ? "..." : item.value.toLocaleString("id-ID")}
            </div>
            <div className="text-[11px] sm:text-xs text-admin-textsecondary font-medium truncate">
              {item.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}