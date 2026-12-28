"use client";

import React from "react";

interface UserStatsGridProps {
  loading: boolean;
  totalActive: number;
  totalPeternak: number;
  totalPembeli: number;
  totalLogistik: number;
}

export function UserStatsGrid({
  loading,
  totalActive,
  totalPeternak,
  totalPembeli,
  totalLogistik,
}: UserStatsGridProps) {
  const cards = [
    {
      label: "Total Pengguna Aktif",
      value: totalActive,
      iconBg: "bg-admin-primary-light text-admin-primary",
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
    },
    {
      label: "Total Penjual (Peternak)",
      value: totalPeternak,
      iconBg: "bg-admin-semgreen/10 text-admin-semgreen",
      icon: "M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .415.336.75.75.75z",
    },
    {
      label: "Total Pembeli",
      value: totalPembeli,
      iconBg: "bg-blue-50 text-blue-600",
      icon: "M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z",
    },
    {
      label: "Mitra Logistik / Kurir",
      value: totalLogistik,
      iconBg: "bg-admin-semamber/10 text-admin-semamber",
      icon: "M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl p-4 sm:p-5 flex items-center gap-3.5 transition-colors hover:border-admin-primary/25"
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d={card.icon}
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="text-2xl font-bold font-tabular text-admin-textprimary leading-tight">
              {loading ? "..." : card.value}
            </div>
            <span className="text-[11px] font-semibold text-admin-textsecondary block truncate mt-0.5">
              {card.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}