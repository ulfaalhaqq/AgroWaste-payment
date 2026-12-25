"use client";

import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { Shipment } from "@/types/shipment";
import {
  formatTodayIndo,
  getShipmentDashboardMetrics,
} from "@/utils/courierHelpers";
import { CourierKpiGrid } from "@/components/courier/dashboard/CourierKpiGrid";
import { CourierPerformanceSection } from "@/components/courier/dashboard/CourierPerformanceSection";
import { ActiveShipmentList } from "@/components/courier/dashboard/ActiveShipmentList";
import { CourierOverviewMapCard } from "@/components/courier/dashboard/CourierOverviewMapCard";

export default function CourierDashboard() {
  const [courierName, setCourierName] = useState("Kurir");
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayStr, setTodayStr] = useState("");

  useEffect(() => {
    setCourierName(getUser()?.name || "Kurir");
    setTodayStr(formatTodayIndo());

    apiFetch("/logistik/shipments")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json?.data)) {
          setShipments(json.data as Shipment[]);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const metrics = useMemo(
    () => getShipmentDashboardMetrics(shipments),
    [shipments],
  );

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in pb-24">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-courier-primary">
            Halo, {courierName}!
          </h2>
          <p className="text-xs sm:text-sm text-courier-textsecondary mt-1">
            Siap untuk pengiriman pupuk AgroWaste hari ini?
          </p>
        </div>

        <div className="px-3.5 py-2 bg-courier-warmbg border border-courier-hairline rounded-xl text-xs sm:text-sm font-bold text-courier-textprimary inline-flex items-center gap-2 shadow-2xs self-start sm:self-auto shrink-0">
          <svg
            className="w-4 h-4 text-courier-primary shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span>{todayStr}</span>
        </div>
      </div>

      {/* KPI Cards */}
      <CourierKpiGrid
        loading={loading}
        totalCount={metrics.totalCount}
        successCount={metrics.successCount}
        activeRoutesCount={metrics.activeRoutesCount}
        scheduledCount={metrics.scheduledCount}
      />

      {/* Statistik Performa Pengiriman */}
      <CourierPerformanceSection
        loading={loading}
        shipments={shipments}
        successCount={metrics.successCount}
      />

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        <ActiveShipmentList
          loading={loading}
          allActiveTasks={metrics.allActiveTasks}
          previewTasks={metrics.latestFiveTasks}
        />

        <CourierOverviewMapCard
          shipments={shipments}
          activeRoutesCount={metrics.activeRoutesCount}
          scheduledCount={metrics.scheduledCount}
        />
      </div>
    </div>
  );
}