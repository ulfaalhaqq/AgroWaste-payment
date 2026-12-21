import React from "react";
import { ArrowUpDown, Filter, Package } from "lucide-react";

export interface ShipmentTabItem {
  label: string;
  count: number;
}

export type PaymentFilterOption = "all" | "paid" | "unpaid";
export type SortOrderOption = "newest" | "oldest";

interface ShipmentFilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  paymentFilter: PaymentFilterOption;
  onPaymentFilterChange: (value: PaymentFilterOption) => void;
  sortOrder: SortOrderOption;
  onToggleSortOrder: () => void;
  filteredTotal: number;
  tabs: ShipmentTabItem[];
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function ShipmentFilterToolbar({
  search,
  onSearchChange,
  paymentFilter,
  onPaymentFilterChange,
  sortOrder,
  onToggleSortOrder,
  filteredTotal,
  tabs,
  activeTab,
  onTabChange,
}: ShipmentFilterToolbarProps) {
  return (
    <div className="space-y-3">
      {/* Baris Kontrol: Kiri (Search & Filter Pembayaran) | Kanan (Total & Urutkan) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        {/* Kiri: Search & Dropdown Pembayaran */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-xs">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-courier-textsecondary">
              <svg
                className="w-3.5 h-3.5"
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
              placeholder="Cari ID Pesanan atau tujuan..."
              className="w-full pl-8 pr-3 py-1.5 bg-courier-surfacewhite border border-courier-hairline rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-courier-primary text-courier-textprimary shadow-2xs"
            />
          </div>

          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-courier-textsecondary absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={paymentFilter}
              onChange={(e) =>
                onPaymentFilterChange(e.target.value as PaymentFilterOption)
              }
              aria-label="Filter status pembayaran ongkir"
              className="w-full sm:w-auto pl-8 pr-7 py-1.5 bg-courier-surfacewhite border border-courier-hairline rounded-lg text-xs font-semibold text-courier-textprimary focus:outline-none focus:ring-1 focus:ring-courier-primary shadow-2xs cursor-pointer"
            >
              <option value="all">Semua Pembayaran</option>
              <option value="paid">Ongkir Lunas</option>
              <option value="unpaid">Belum Dibayar (COD)</option>
            </select>
          </div>
        </div>

        {/* Kanan: Badge Total Pengiriman & Tombol Terbaru/Terlama */}
        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-courier-warmbg border border-courier-hairline rounded-lg text-[11px] font-bold text-courier-textprimary">
            <Package className="w-3.5 h-3.5 text-courier-primary" />
            <span>Total: {filteredTotal} Pengiriman</span>
          </span>

          <button
            type="button"
            onClick={onToggleSortOrder}
            title="Ubah urutan waktu pengiriman"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-courier-surfacewhite hover:bg-courier-warmbg border border-courier-hairline rounded-lg text-xs font-bold text-courier-textprimary transition-colors shadow-2xs"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-courier-primary" />
            <span>{sortOrder === "newest" ? "Terbaru" : "Terlama"}</span>
          </button>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex border-b border-courier-hairline overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => onTabChange(tab.label)}
            className={`px-4 sm:px-5 py-2.5 font-semibold text-xs sm:text-sm whitespace-nowrap transition-colors border-b-2 flex items-center gap-1.5 ${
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
    </div>
  );
}