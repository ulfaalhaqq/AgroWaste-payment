"use client";

import React from "react";
import type {
  CourierAssignFilter,
  SortOrder,
  StatusFilter,
} from "./logisticsTypes";

interface LogisticsFilterToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (val: StatusFilter) => void;
  courierFilter: CourierAssignFilter;
  onCourierChange: (val: CourierAssignFilter) => void;
  sortOrder: SortOrder;
  onSortChange: (val: SortOrder) => void;
  totalFiltered: number;
}

export function LogisticsFilterToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  courierFilter,
  onCourierChange,
  sortOrder,
  onSortChange,
  totalFiltered,
}: LogisticsFilterToolbarProps) {
  return (
    <div className="px-4 py-2.5 border-b border-admin-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-2 bg-white">
      {/* Kiri: Search + Filter Dropdowns */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Cari */}
        <div className="relative w-full sm:w-64">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-admin-textsecondary">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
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
            placeholder="Cari nomor order, peternak, atau pembeli..."
            className="w-full h-8 pl-8 pr-3 bg-white border border-black/10 rounded-xl text-xs text-admin-textprimary placeholder:text-admin-textsecondary/70 focus:outline-none focus:ring-2 focus:ring-admin-primary/10 focus:border-admin-primary/40 transition-all"
          />
        </div>

        {/* Filter Status */}
        <div className="relative inline-flex items-center">
          <span className="absolute left-2.5 pointer-events-none text-admin-textsecondary">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </span>
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
            aria-label="Filter status pengiriman"
            className="appearance-none h-8 pl-8 pr-7 bg-white hover:bg-gray-50 border border-black/10 rounded-xl text-xs font-semibold text-admin-textprimary focus:outline-none focus:ring-2 focus:ring-admin-primary/10 focus:border-admin-primary/40 cursor-pointer transition-all"
          >
            <option value="ALL">Semua Status</option>
            <option value="menunggu_pembayaran">Menunggu Pembayaran</option>
            <option value="dikonfirmasi">Dikonfirmasi</option>
            <option value="dikirim">Sedang Dikirim</option>
            <option value="terlambat">Terlambat (&gt; 24 Jam)</option>
            <option value="selesai">Terkirim</option>
            <option value="masalah">Dibatalkan / Ditolak</option>
          </select>
          <span className="absolute right-2.5 pointer-events-none text-admin-textsecondary">
            <svg
              className="w-3 h-3"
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
          </span>
        </div>

        {/* Filter Kurir */}
        <div className="relative inline-flex items-center">
          <span className="absolute left-2.5 pointer-events-none text-admin-textsecondary">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 4h18M6 10h12M10 16h4"
              />
            </svg>
          </span>
          <select
            value={courierFilter}
            onChange={(e) =>
              onCourierChange(e.target.value as CourierAssignFilter)
            }
            aria-label="Filter kurir"
            className="appearance-none h-8 pl-8 pr-7 bg-white hover:bg-gray-50 border border-black/10 rounded-xl text-xs font-semibold text-admin-textprimary focus:outline-none focus:ring-2 focus:ring-admin-primary/10 focus:border-admin-primary/40 cursor-pointer transition-all"
          >
            <option value="ALL">Semua Kurir</option>
            <option value="assigned">Ada Kurir</option>
            <option value="unassigned">Belum Ada Kurir</option>
          </select>
          <span className="absolute right-2.5 pointer-events-none text-admin-textsecondary">
            <svg
              className="w-3 h-3"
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
          </span>
        </div>
      </div>

      {/* Kanan: Badge Jumlah + Sort */}
      <div className="flex items-center gap-1.5 self-start lg:self-auto shrink-0">
        <span className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-700 text-xs font-bold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {totalFiltered} Pengiriman
        </span>

        <button
          type="button"
          onClick={() =>
            onSortChange(sortOrder === "newest" ? "oldest" : "newest")
          }
          className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-white hover:bg-gray-50 border border-black/10 text-admin-textprimary text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
          title="Urutkan berdasarkan tanggal pesanan"
        >
          <svg
            className="w-3.5 h-3.5 text-admin-textsecondary"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
            />
          </svg>
          {sortOrder === "newest" ? "Terbaru" : "Terlama"}
        </button>
      </div>
    </div>
  );
}