"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { getUser } from "@/lib/auth";
import {
  DashboardStats,
  Order,
  PLATFORM_FEE_RATE,
  buildChartBars,
} from "@/components/seller/overview/overviewHelpers";
import { OverviewStatsCards } from "@/components/seller/overview/OverviewStatsCards";
import { SalesChartCard } from "@/components/seller/overview/SalesChartCard";
import { RecentOrdersCard } from "@/components/seller/overview/RecentOrdersCard";

export default function OverviewPage() {
  const [userName, setUserName] = useState("Peternak");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState("");
  const [timeRange, setTimeRange] = useState<"7d" | "1m" | "1y">("7d");

  useEffect(() => {
    setUserName(getUser()?.name ?? "Peternak");
    setToday(
      new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date()),
    );

    Promise.all([
      apiFetch("/seller/dashboard")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      apiFetch("/orders")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      apiFetch("/wallet")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([dashRes, ordersRes, walletRes]) => {
      if (dashRes?.success) setStats(dashRes.data as DashboardStats);
      if (ordersRes?.success && Array.isArray(ordersRes.data)) {
        setAllOrders(ordersRes.data as Order[]);
        setOrders((ordersRes.data as Order[]).slice(0, 3));
      }
      if (walletRes?.success) {
        setWalletBalance(Number(walletRes.data?.balance ?? 0));
      }
      setLoading(false);
    });
  }, []);

  const { bars, ySteps } = useMemo(
    () =>
      buildChartBars(
        stats?.chart_data || [],
        Number(stats?.total_pendapatan || 0),
        timeRange,
        allOrders,
      ),
    [stats, timeRange, allOrders],
  );

  const totalPendapatan = useMemo(() => {
    const VALID_STATUSES = ["dikonfirmasi", "diproses", "dikirim", "selesai"];
    const valid = allOrders.filter((o) => VALID_STATUSES.includes(o.status));
    const gross =
      valid.length > 0
        ? valid.reduce((acc, o) => acc + Number(o.total_price || 0), 0)
        : Number(stats?.total_pendapatan || 0);

    return gross * (1 - PLATFORM_FEE_RATE);
  }, [allOrders, stats]);

  const totalKgTerjual = useMemo(() => {
    const VALID_STATUSES = ["dikonfirmasi", "diproses", "dikirim", "selesai"];
    const valid = allOrders.filter((o) => VALID_STATUSES.includes(o.status));
    if (valid.length > 0) {
      return valid.reduce((acc, o) => {
        let kg = 0;
        if (o.items && Array.isArray(o.items)) {
          o.items.forEach((item) => {
            kg += Number(item.quantity_kg || item.berat_kg || 0);
          });
        } else if (o.quantity_kg || o.berat_kg) {
          kg += Number(o.quantity_kg || o.berat_kg || 0);
        }
        return acc + kg;
      }, 0);
    }
    return Number(stats?.total_terjual_kg || 0);
  }, [allOrders, stats]);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-seller-textprimary mb-1 flex items-center gap-2">
            <span className="break-words">Selamat Datang, {userName}!</span>
            <svg
              className="w-6 h-6 sm:w-7 sm:h-7 text-amber-600 inline-block shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5a1.5 1.5 0 013 0v4m0-4a1.5 1.5 0 013 0v4"
              />
            </svg>
          </h2>
          <p className="text-xs sm:text-sm text-seller-textsecondary">
            Ringkasan performa penjualan limbah pertanian Anda per {today}.
          </p>
        </div>
        <Link
          href="/seller/inventory"
          className="px-4 py-2.5 bg-seller-primary text-white text-xs sm:text-sm font-bold rounded-xl hover:bg-seller-primary-hover transition-colors shadow-md shadow-seller-primary/20 flex items-center justify-center gap-2 w-full sm:w-auto shrink-0"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span>Unggah Listing Baru</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <OverviewStatsCards
        loading={loading}
        stats={stats}
        totalPendapatan={totalPendapatan}
        totalKgTerjual={totalKgTerjual}
        walletBalance={walletBalance}
      />

      {/* Chart + Ringkasan Terjual */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SalesChartCard
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
          bars={bars}
          ySteps={ySteps}
        />

        <div className="bg-seller-primary rounded-2xl p-5 sm:p-6 lg:p-7 text-white flex flex-col justify-between relative overflow-hidden shadow-lg shadow-seller-primary/20 min-h-[260px] lg:min-h-[380px]">
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white opacity-5 rounded-full blur-2xl pointer-events-none" />
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">
              Ringkasan Terjual
            </h3>
            <div className="flex items-baseline gap-3 mb-4 sm:mb-6">
              <span className="text-4xl sm:text-5xl font-bold tracking-tight font-tabular">
                {loading ? "..." : totalKgTerjual.toLocaleString("id-ID")}
              </span>
              <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold tracking-wider uppercase">
                kg terjual
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed mb-6">
              Total limbah organik yang berhasil dijual dan dialihkan dari
              pembuangan terbuka.
            </p>
          </div>
          <Link
            href="/seller/inventory"
            className="w-full py-3 bg-white text-seller-primary rounded-xl font-bold text-sm shadow-sm hover:bg-gray-50 transition-colors text-center block"
          >
            Kelola Produk
          </Link>
        </div>
      </div>

      {/* Pesanan Terbaru */}
      <RecentOrdersCard loading={loading} orders={orders} />
    </div>
  );
}