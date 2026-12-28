"use client";

import React, { useEffect, useRef, useState } from "react";
import type { TimeRange } from "./adminDashboardTypes";

interface CustomTimeframeDropdownProps {
  value: TimeRange;
  onChange: (val: TimeRange) => void;
  colorScheme?: "admin" | "seller";
}

const OPTIONS: { key: TimeRange; label: string }[] = [
  { key: "7d", label: "7 Hari Terakhir" },
  { key: "1m", label: "1 Bulan Terakhir" },
  { key: "1y", label: "1 Tahun Terakhir" },
];

export function CustomTimeframeDropdown({
  value,
  onChange,
  colorScheme = "admin",
}: CustomTimeframeDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLabel =
    OPTIONS.find((o) => o.key === value)?.label || "7 Hari Terakhir";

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
        className="bg-white hover:bg-[#F4F1EA] border border-black/10 text-gray-800 font-bold text-xs px-3.5 py-2 rounded-xl shadow-sm flex items-center gap-2 transition-all duration-200 active:scale-95 cursor-pointer"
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
        <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-black/10 rounded-xl shadow-xl z-30 p-1.5 animate-in fade-in zoom-in-95 duration-150">
          {OPTIONS.map((opt) => {
            const isSelected = value === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  onChange(opt.key);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-xs font-bold rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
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