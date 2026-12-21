import React from "react";

export interface ShipmentTabItem {
  label: string;
  count: number;
}

interface ShipmentFilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  tabs: ShipmentTabItem[];
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function ShipmentFilterToolbar({
  search,
  onSearchChange,
  tabs,
  activeTab,
  onTabChange,
}: ShipmentFilterToolbarProps) {
  return (
    <>
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-courier-textsecondary">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari ID Pesanan atau kota tujuan..."
            className="w-full pl-9 pr-4 py-2 bg-courier-surfacewhite border border-courier-hairline rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-courier-primary text-courier-textprimary shadow-sm"
          />
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex border-b border-courier-hairline overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => onTabChange(tab.label)}
            className={`px-6 py-3 font-semibold text-sm whitespace-nowrap transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === tab.label
                ? "border-courier-primary text-courier-primary"
                : "border-transparent text-courier-textsecondary hover:text-courier-textprimary hover:border-courier-hairline"
            }`}
          >
            {tab.label}
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                activeTab === tab.label
                  ? "bg-courier-primary text-white"
                  : "bg-[#EAE6E1] text-courier-textsecondary"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}