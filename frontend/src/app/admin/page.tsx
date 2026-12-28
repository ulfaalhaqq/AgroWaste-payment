"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { AdminKpiGrid } from "@/components/admin/dashboard/AdminKpiGrid";
import { AdminGrowthChart } from "@/components/admin/dashboard/AdminGrowthChart";
import { AdminActionQueueCard } from "@/components/admin/dashboard/AdminActionQueueCard";
import type { Stats } from "@/components/admin/dashboard/adminDashboardTypes";

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/admin/dashboard")
      .then((res) => (res.ok ? res.json() : { data: null }))
      .then((json) => {
        if (json.success && json.data) {
          setStats(json.data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-admin-textprimary mb-1">
            Ringkasan Platform
          </h2>
          <p className="text-sm text-admin-textsecondary">
            Metrik performa dan antrean operasional ekosistem AgroWaste.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/users"
            className="px-4 py-2 bg-admin-primary text-white text-sm font-bold rounded-xl hover:bg-admin-primary-hover transition-colors shadow-md shadow-admin-primary/20 w-full sm:w-auto text-center"
          >
            Kelola Pengguna
          </Link>
        </div>
      </div>

      {/* Row 1: 4 Column KPI Grid */}
      <AdminKpiGrid stats={stats} loading={loading} />

      {/* Row 2: Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AdminGrowthChart stats={stats} />
        <AdminActionQueueCard stats={stats} loading={loading} />
      </div>
    </div>
  );
}