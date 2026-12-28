"use client";

import React, { useEffect, useRef, useState } from "react";
import { formatRupiah } from "./overviewHelpers";

function CustomTimeframeDropdown({
  value,
  onChange,
  colorScheme = "seller",
}: {
  value: "7d" | "1m" | "1y";
  onChange: (val: "7d" | "1m" | "1y") => void;
  colorScheme?: "admin" | "seller";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const options = [
    { key: "7d", label: "7 Hari Terakhir" },
    { key: "1m", label: "1 Bulan Terakhir" },
    { key: "1y", label: "1 Tahun Terakhir" },
  ] as const;

  const currentLabel =
    options.find((o) => o.key === value)?.label || "7 Hari Terakhir";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isSeller = colorScheme === "seller";
  const primaryColor = isSeller ? "text-seller-primary" : "text-admin-primary";
  const activeBg = isSeller
    ? "bg-seller-primary-light text-seller-primary"
    : "bg-admin-primary-light text-admin-primary";

  return (
    <div
      className="relative shrink-0 self-start sm:self-auto"
      ref={dropdownRef}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white hover:bg-[#F4F1EA] border border-black/10 text-gray-800 font-bold text-xs px-3.5 py-2 rounded-xl shadow-sm flex items-center gap-2 transition-all duration-200 active:scale-95"
      >
        <svg
          className={`w-3.5 h-3.5 ${primaryColor}`}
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
        <span>{currentLabel}</span>
        <svg
          className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-48 bg-white border border-black/10 rounded-xl shadow-xl z-30 p-1.5 animate-in fade-in zoom-in-95 duration-150">
          {options.map((opt) => {
            const isSelected = value === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  onChange(opt.key);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-xs font-bold rounded-lg flex items-center justify-between transition-colors ${
                  isSelected ? activeBg : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && (
                  <svg
                    className={`w-4 h-4 ${primaryColor}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface SalesChartCardProps {
  timeRange: "7d" | "1m" | "1y";
  onTimeRangeChange: (val: "7d" | "1m" | "1y") => void;
  bars: Array<{ label: string; value: number; pct: number }>;
  ySteps: string[];
}

export function SalesChartCard({
  timeRange,
  onTimeRangeChange,
  bars,
  ySteps,
}: SalesChartCardProps) {
  return (
    <div className="bg-seller-surfacewhite border border-seller-hairline p-4 sm:p-6 lg:p-7 rounded-2xl lg:col-span-2 flex flex-col justify-between min-h-[320px] sm:min-h-[380px] group transition-colors hover:border-seller-primary/20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-seller-textprimary">
            Performa Penjualan
          </h3>
          <p className="text-xs text-seller-textsecondary mt-0.5">
            {timeRange === "7d" && "Distribusi pendapatan 7 hari terakhir."}
            {timeRange === "1m" && "Distribusi pendapatan 1 bulan terakhir."}
            {timeRange === "1y" && "Distribusi pendapatan 1 tahun terakhir."}
          </p>
        </div>

        <CustomTimeframeDropdown
          value={timeRange}
          onChange={onTimeRangeChange}
          colorScheme="seller"
        />
      </div>

      <div className="flex-1 flex flex-col justify-between mt-4 relative h-[220px] sm:h-[250px]">
        <div className="relative flex-1 w-full flex h-[185px] sm:h-[210px]">
          <div className="w-10 sm:w-12 shrink-0 flex flex-col justify-between text-[9px] sm:text-[10px] font-bold text-seller-textsecondary font-tabular pb-6 select-none border-r border-seller-hairline/40 pr-1.5 sm:pr-2">
            {ySteps.map((step, idx) => (
              <span key={idx} className="text-right block">
                {step}
              </span>
            ))}
          </div>

          <div className="relative flex-1 h-full pl-1.5 sm:pl-2 pr-1 sm:pr-2">
            <div className="absolute inset-x-0 inset-y-0 flex flex-col justify-between pointer-events-none pb-6">
              <div className="border-b border-dashed border-seller-hairline/60 w-full" />
              <div className="border-b border-dashed border-seller-hairline/60 w-full" />
              <div className="border-b border-dashed border-seller-hairline/60 w-full" />
              <div className="border-b border-dashed border-seller-hairline/60 w-full" />
              <div className="border-b border-seller-hairline/80 w-full" />
            </div>

            <div className="relative h-full flex items-end justify-between pb-6 pt-2 z-10">
              {bars.map((bar, i) => {
                const is12Items = bars.length > 8;
                const maxWClass = is12Items
                  ? "max-w-[18px] sm:max-w-[38px]"
                  : "max-w-[30px] sm:max-w-[52px]";

                return (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center h-full justify-end px-0.5"
                  >
                    {bar.value > 0 ? (
                      <div
                        className={`w-full ${maxWClass} bg-gradient-to-t from-[#24332B] to-[#3B5446] rounded-t-lg sm:rounded-t-xl transition-all duration-300 group/bar hover:from-[#1C2922] hover:to-[#4C6B59] hover:shadow-lg shadow-seller-primary/10 relative cursor-pointer`}
                        style={{ height: `${bar.pct}%` }}
                      >
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#1E293B] text-white text-[10px] px-2.5 py-1.5 rounded-xl opacity-0 pointer-events-none group-hover/bar:opacity-100 group-hover/bar:-translate-y-1 transition-all duration-200 whitespace-nowrap font-bold shadow-xl z-30 flex flex-col items-center">
                          <span>{formatRupiah(bar.value)}</span>
                          <span className="text-[9px] text-gray-300 font-normal">
                            {bar.label}
                          </span>
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1E293B]" />
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`w-full ${maxWClass} h-[3px] bg-seller-hairline/60 rounded-full transition-all group/bar relative cursor-pointer hover:bg-seller-primary/40`}
                      >
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#1E293B] text-white text-[10px] px-2.5 py-1.5 rounded-xl opacity-0 pointer-events-none group-hover/bar:opacity-100 group-hover/bar:-translate-y-1 transition-all duration-200 whitespace-nowrap font-bold shadow-xl z-30 flex flex-col items-center">
                          <span>Rp 0</span>
                          <span className="text-[9px] text-gray-300 font-normal">
                            {bar.label}
                          </span>
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1E293B]" />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="w-full flex border-t border-seller-hairline pt-2">
          <div className="w-10 sm:w-12 shrink-0" />
          <div className="flex-1 flex justify-between pl-1.5 sm:pl-2 pr-1 sm:pr-2 text-[9px] sm:text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider">
            {bars.map((bar, i) => (
              <div key={i} className="flex-1 text-center truncate px-0.5">
                {bar.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}