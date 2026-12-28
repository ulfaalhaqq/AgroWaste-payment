"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Calendar, Check, ChevronDown } from "lucide-react";
import { Shipment } from "@/types/shipment";

interface CourierPerformanceSectionProps {
  loading: boolean;
  shipments: Shipment[];
  successCount: number;
}

type RangeKey = "7d" | "30d" | "1y";

const RANGE_OPTIONS: { key: RangeKey; label: string; desc: string }[] = [
  {
    key: "7d",
    label: "7 Hari Terakhir",
    desc: "Distribusi pengiriman selesai 7 hari terakhir.",
  },
  {
    key: "30d",
    label: "1 Bulan Terakhir",
    desc: "Distribusi pengiriman selesai 4 minggu terakhir.",
  },
  {
    key: "1y",
    label: "1 Tahun Terakhir",
    desc: "Distribusi pengiriman selesai 12 bulan terakhir.",
  },
];

const DAY_NAMES = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];
const MONTH_NAMES = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MEI",
  "JUN",
  "JUL",
  "AGU",
  "SEP",
  "OKT",
  "NOV",
  "DES",
];

function getShipmentDate(s: Shipment): Date | null {
  const raw =
    (s as Shipment & { updated_at?: string; delivered_at?: string })
      .delivered_at ||
    (s as Shipment & { updated_at?: string }).updated_at ||
    (s as Shipment & { created_at?: string }).created_at;
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

export function CourierPerformanceSection({
  loading,
  shipments,
  successCount,
}: CourierPerformanceSectionProps) {
  const [range, setRange] = useState<RangeKey>("7d");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeRange =
    RANGE_OPTIONS.find((r) => r.key === range) ?? RANGE_OPTIONS[0];

  const chartData = useMemo(() => {
    const completed = shipments.filter((s) =>
      ["selesai", "terkirim", "diterima", "completed"].includes(
        String(s.status ?? "").toLowerCase(),
      ),
    );
    const now = new Date();

    if (range === "7d") {
      const buckets = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - (6 - i));
        return {
          label: DAY_NAMES[d.getDay()],
          key: d.toISOString().slice(0, 10),
          value: 0,
        };
      });

      completed.forEach((s) => {
        const d = getShipmentDate(s);
        if (!d) return;
        const key = new Date(d.getFullYear(), d.getMonth(), d.getDate())
          .toISOString()
          .slice(0, 10);
        const found = buckets.find((b) => b.key === key);
        if (found) found.value += 1;
      });

      return buckets;
    }

    if (range === "30d") {
      const buckets = Array.from({ length: 4 }, (_, i) => ({
        label: `MGG ${i + 1}`,
        value: 0,
      }));

      completed.forEach((s) => {
        const d = getShipmentDate(s);
        if (!d) return;
        const diffDays = Math.floor(
          (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24),
        );
        if (diffDays >= 0 && diffDays < 28) {
          const idx = 3 - Math.floor(diffDays / 7);
          if (buckets[idx]) buckets[idx].value += 1;
        }
      });

      return buckets;
    }

    // 1 tahun (12 bulan terakhir)
    const buckets = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
      return {
        label: MONTH_NAMES[d.getMonth()],
        year: d.getFullYear(),
        month: d.getMonth(),
        value: 0,
      };
    });

    completed.forEach((s) => {
      const d = getShipmentDate(s);
      if (!d) return;
      const found = buckets.find(
        (b) => b.year === d.getFullYear() && b.month === d.getMonth(),
      );
      if (found) found.value += 1;
    });

    return buckets;
  }, [shipments, range]);

  const rawMax = Math.max(...chartData.map((d) => d.value), 0);
  const yMax = Math.max(4, Math.ceil(rawMax / 4) * 4);
  const yTicks = [yMax, (yMax * 3) / 4, yMax / 2, yMax / 4, 0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
      {/* Kolom Kiri: Grafik Performa Pengiriman */}
      <div className="lg:col-span-8 bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
        {/* Header + Dropdown Filter */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-6">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-courier-textprimary">
              Performa Pengiriman
            </h3>
            <p className="text-xs text-courier-textsecondary mt-1">
              {activeRange.desc}
            </p>
          </div>

          <div className="relative self-start" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-courier-hairline rounded-xl text-xs font-semibold text-courier-textprimary hover:bg-courier-warmbg/50 transition-colors shadow-2xs"
            >
              <Calendar className="w-3.5 h-3.5 text-courier-textsecondary" />
              <span>{activeRange.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-courier-textsecondary transition-transform ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-courier-hairline rounded-2xl shadow-lg p-1.5 z-20 animate-fade-in">
                {RANGE_OPTIONS.map((opt) => {
                  const isActive = opt.key === range;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setRange(opt.key);
                        setDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-courier-warmbg text-courier-textprimary"
                          : "text-courier-textsecondary hover:bg-courier-warmbg/50 hover:text-courier-textprimary"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isActive && (
                        <Check className="w-3.5 h-3.5 text-courier-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="flex gap-3 items-stretch h-48 sm:h-52">
          {/* Y Axis */}
          <div className="flex flex-col justify-between text-right text-[10px] font-semibold text-courier-textsecondary pr-1 pb-6 shrink-0 font-tabular">
            {yTicks.map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>

          {/* Bars & Gridlines */}
          <div className="relative flex-1 flex flex-col justify-end">
            {/* Dashed Horizontal Gridlines */}
            <div className="absolute inset-0 bottom-6 flex flex-col justify-between pointer-events-none">
              {yTicks.map((tick, idx) => (
                <div
                  key={tick}
                  className={`w-full border-t ${
                    idx === yTicks.length - 1
                      ? "border-courier-hairline"
                      : "border-dashed border-courier-hairline/70"
                  }`}
                />
              ))}
            </div>

            {/* Bars */}
            <div className="relative z-10 flex items-end justify-around gap-1.5 sm:gap-3 h-full pb-6 px-1">
              {loading ? (
                <div className="w-full h-full flex items-center justify-center text-xs text-courier-textsecondary animate-pulse">
                  Memuat grafik...
                </div>
              ) : (
                chartData.map((d) => {
                  const pct = yMax > 0 ? (d.value / yMax) * 100 : 0;
                  return (
                    <div
                      key={d.label}
                      className="flex-1 flex flex-col items-center justify-end h-full group relative"
                    >
                      {/* Tooltip on hover */}
                      <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-7 bg-courier-textprimary text-white text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap">
                        {d.value} paket
                      </div>
                      <div
                        className={`w-full max-w-[36px] rounded-t-md transition-all duration-300 ${
                          d.value > 0
                            ? "bg-courier-primary group-hover:opacity-85"
                            : "bg-courier-warmbg border border-courier-hairline/80"
                        }`}
                        style={{
                          height: d.value > 0 ? `${Math.max(pct, 6)}%` : "4px",
                        }}
                      />
                    </div>
                  );
                })
              )}
            </div>

            {/* X Axis Labels */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-around px-1">
              {chartData.map((d) => (
                <span
                  key={d.label}
                  className="flex-1 text-center text-[10px] font-bold text-courier-textsecondary tracking-wide truncate"
                >
                  {d.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Kolom Kanan: Ringkasan Pengiriman */}
      <div className="lg:col-span-4 bg-courier-primary rounded-2xl p-6 text-white flex flex-col justify-between gap-6 shadow-md shadow-courier-primary/15">
        <div>
          <h3 className="text-base font-bold text-white/95">
            Ringkasan Pengiriman
          </h3>

          <div className="flex flex-wrap items-center gap-3 mt-4">
            <span className="text-4xl sm:text-5xl font-bold font-tabular leading-none">
              {loading ? "..." : successCount}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider text-white/90">
              Paket Terkirim
            </span>
          </div>

          <p className="text-xs sm:text-sm text-white/75 mt-4 leading-relaxed">
            Total pesanan pupuk organik yang berhasil dijemput dan diantar
            dengan aman hingga ke pembeli.
          </p>
        </div>

        <Link
          href="/courier/shipments"
          className="w-full py-3 bg-white hover:bg-gray-50 text-courier-primary rounded-xl text-xs sm:text-sm font-bold text-center transition-colors shadow-sm"
        >
          Kelola Pengiriman
        </Link>
      </div>
    </div>
  );
}