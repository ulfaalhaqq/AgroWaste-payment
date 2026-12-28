"use client";

import React from "react";
import Link from "next/link";
import { formatRupiah, type Stats } from "./adminDashboardTypes";

interface AdminKpiGridProps {
  stats: Stats | null;
  loading: boolean;
}

export function AdminKpiGrid({ stats, loading }: AdminKpiGridProps) {
  const kpis = [
    {
      label: "Total Pengguna",
      href: "/admin/users",
      trend: "12%",
      value: stats?.total_users.toLocaleString("id-ID") ?? "0",
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
    },
    {
      label: "Total Transaksi",
      href: "/admin/logistics",
      trend: "5%",
      value: stats?.total_transaksi.toLocaleString("id-ID") ?? "0",
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    },
    {
      label: "Nilai Transaksi",
      href: "/admin/revenue",
      trend: "18%",
      value: formatRupiah(stats?.total_pendapatan ?? 0),
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      label: "Dampak Lingkungan",
      href: "/admin/impact",
      trend: "100%",
      value: stats?.total_limbah_kg
        ? `${(Number(stats.total_limbah_kg) / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} Ton`
        : "0 Ton",
      icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {kpis.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className="bg-admin-surfacewhite border border-admin-hairline p-4 sm:p-6 rounded-xl sm:rounded-2xl flex flex-col justify-between group transition-colors hover:border-admin-primary/30"
        >
          <div className="flex justify-between items-start mb-2 sm:mb-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-admin-primary-light text-admin-primary flex items-center justify-center group-hover:bg-admin-primary/20 transition-colors">
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={item.icon}
                />
              </svg>
            </div>
            <span className="text-[10px] sm:text-xs font-bold text-admin-semgreen bg-green-50 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-lg flex items-center gap-0.5 sm:gap-1">
              <svg
                className="w-2.5 h-2.5 sm:w-3 sm:h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 10l7-7m0 0l7 7m-7-7v18"
                />
              </svg>
              {loading ? "..." : item.trend}
            </span>
          </div>
          <div>
            <span className="text-[9px] sm:text-[10px] font-bold text-admin-textsecondary uppercase tracking-wider block mb-0.5 sm:mb-1">
              {item.label}
            </span>
            <h3 className="text-lg sm:text-2xl font-bold text-admin-textprimary font-tabular">
              {loading ? "..." : item.value}
            </h3>
          </div>
        </Link>
      ))}
    </div>
  );
}