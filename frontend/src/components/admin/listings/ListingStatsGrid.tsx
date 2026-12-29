"use client";

import React from "react";

interface ListingStatsGridProps {
  pendingCount: number;
  approvedToday: number;
  rejectedWeekly: number;
}

export function ListingStatsGrid({
  pendingCount,
  approvedToday,
  rejectedWeekly,
}: ListingStatsGridProps) {
  const stats = [
    {
      title: "Total Menunggu",
      value: pendingCount,
      description: "Butuh verifikasi segera",
      arc: "bg-admin-semamber/10",
      valueColor: "text-admin-semamber",
    },
    {
      title: "Disetujui Hari Ini",
      value: approvedToday,
      description: "Sesuai target harian",
      arc: "bg-admin-semgreen/10",
      valueColor: "text-admin-semgreen",
    },
    {
      title: "Ditolak (Mingguan)",
      value: rejectedWeekly,
      description: "Rata-rata per minggu",
      arc: "bg-admin-semred/10",
      valueColor: "text-admin-semred",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((item) => (
        <div
          key={item.title}
          className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl p-6 relative overflow-hidden"
        >
          <div
            className={`absolute right-0 top-0 w-24 h-24 rounded-bl-full -mr-4 -mt-4 ${item.arc}`}
            aria-hidden="true"
          />
          <span className="text-[10px] font-bold text-admin-textsecondary uppercase tracking-wider block mb-2">
            {item.title}
          </span>
          <div className={`text-3xl font-bold font-tabular ${item.valueColor}`}>
            {item.value}
          </div>
          <p className="text-xs text-admin-textsecondary mt-1">
            {item.description}
          </p>
        </div>
      ))}
    </div>
  );
}