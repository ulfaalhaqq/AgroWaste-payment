"use client";

import React, { useEffect, useRef, useState } from "react";
import { MotorIcon, TruckIcon } from "./VehicleIcons";

export type VehicleType = "Motor" | "Mobil Pick-up";

interface CustomVehicleDropdownProps {
  value: VehicleType;
  onChange: (val: VehicleType) => void;
}

export function CustomVehicleDropdown({
  value,
  onChange,
}: CustomVehicleDropdownProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options: Array<{
    id: VehicleType;
    label: string;
    sublabel: string;
    IconComponent: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: "Motor",
      label: "Motor (Kurir Instan)",
      sublabel: "Maks 25 kg • Rp 7k + Rp 2k/km",
      IconComponent: MotorIcon,
    },
    {
      id: "Mobil Pick-up",
      label: "Mobil Pick-up (Armada Kargo)",
      sublabel: "Maks 700 kg/mobil • Rp 25k + Rp 3.5k/km",
      IconComponent: TruckIcon,
    },
  ];

  const selected = options.find((o) => o.id === value) || options[1];
  const SelectedIcon = selected.IconComponent;

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-2 bg-white border border-courier-hairline hover:border-courier-primary/40 rounded-xl flex items-center justify-between shadow-sm hover:shadow transition-all group cursor-pointer"
      >
        <div className="flex items-center gap-3 text-left truncate">
          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0">
            <SelectedIcon className="w-4 h-4" />
          </div>
          <div className="truncate">
            <span className="text-xs font-bold text-courier-textprimary block leading-tight">
              {selected.label}
            </span>
            <span className="text-[10px] text-courier-textsecondary font-medium block">
              {selected.sublabel}
            </span>
          </div>
        </div>
        <svg
          className={`w-4 h-4 text-courier-textsecondary transition-transform duration-200 shrink-0 ml-2 ${
            open ? "rotate-180 text-courier-primary" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-courier-hairline rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in p-1.5 space-y-1">
          {options.map((opt) => {
            const isSelected = opt.id === value;
            const ItemIcon = opt.IconComponent;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-emerald-50/70 border border-emerald-200/60"
                    : "hover:bg-gray-50 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <ItemIcon className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <span
                      className={`text-xs font-bold block ${
                        isSelected
                          ? "text-emerald-900"
                          : "text-courier-textprimary"
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span className="text-[10px] text-courier-textsecondary font-medium block">
                      {opt.sublabel}
                    </span>
                  </div>
                </div>
                {isSelected && (
                  <svg
                    className="w-4 h-4 text-emerald-600 shrink-0 ml-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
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