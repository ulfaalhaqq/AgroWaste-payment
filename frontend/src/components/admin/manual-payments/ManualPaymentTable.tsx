"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpDown, Eye, Filter, Search } from "lucide-react";
import {
  formatDateTime,
  formatRupiah,
  hasProof,
  orderStatusInfo,
  type ManualOrder,
  type PaymentStatusFilter,
  type SortOrder,
} from "./manualPaymentTypes";

interface ManualPaymentTableProps {
  items: ManualOrder[];
  loading: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: PaymentStatusFilter;
  onStatusChange: (val: PaymentStatusFilter) => void;
  sortOrder: SortOrder;
  onToggleSort: () => void;
  onViewDetail: (item: ManualOrder) => void;
}

const PAGE_SIZE = 10;

export function ManualPaymentTable({
  items,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortOrder,
  onToggleSort,
  onViewDetail,
}: ManualPaymentTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [items.length]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedItems = items.slice(startIndex, startIndex + PAGE_SIZE);
  const endIndex = Math.min(startIndex + PAGE_SIZE, items.length);

  return (
    <div className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl overflow-hidden">
      {/* Toolbar ala Wallet Kurir */}
      <div className="p-4 border-b border-admin-hairline flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-admin-textprimary">
            Daftar Transfer Manual
          </h3>
          <span className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {items.length} Transaksi
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-52">
            <Search className="w-3.5 h-3.5 text-admin-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari pesanan, pembeli..."
              className="w-full h-8 pl-8 pr-3 bg-white border border-admin-hairline rounded-xl text-xs text-admin-textprimary placeholder:text-admin-textsecondary/70 focus:outline-none focus:ring-2 focus:ring-admin-primary/10"
            />
          </div>

          <div className="relative inline-flex items-center">
            <Filter className="w-3.5 h-3.5 text-admin-textsecondary absolute left-2.5 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) =>
                onStatusChange(e.target.value as PaymentStatusFilter)
              }
              aria-label="Filter status transfer manual"
              className="appearance-none h-8 pl-8 pr-7 bg-white border border-admin-hairline rounded-xl text-xs font-semibold text-admin-textprimary cursor-pointer focus:outline-none focus:ring-2 focus:ring-admin-primary/10"
            >
              <option value="ALL">Semua Status</option>
              <option value="perlu_dicek">Perlu Dicek</option>
              <option value="belum_ada_bukti">Belum Ada Bukti</option>
              <option value="sudah_dikonfirmasi">Sudah Dikonfirmasi</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleSort}
            className="inline-flex items-center gap-1.5 h-8 px-3 bg-white hover:bg-admin-warmbg border border-admin-hairline rounded-xl text-xs font-semibold text-admin-textprimary cursor-pointer transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-admin-textsecondary" />
            {sortOrder === "newest" ? "Terbaru" : "Terlama"}
          </button>
        </div>
      </div>

      {/* Tabel */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-center border-collapse">
          <thead>
            <tr className="border-b border-admin-hairline bg-[#F9F8F6] text-[10px] font-bold text-admin-textsecondary uppercase tracking-wider">
              <th className="px-4 py-3 text-center w-12">No</th>
              <th className="px-4 py-3 text-center">Pesanan</th>
              <th className="px-4 py-3 text-center">Nominal</th>
              <th className="px-4 py-3 text-center">Tanggal</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center w-32">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-hairline text-xs bg-white">
            {loading && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-admin-textsecondary animate-pulse"
                >
                  Memuat data transfer manual...
                </td>
              </tr>
            )}

            {!loading && paginatedItems.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-admin-textsecondary"
                >
                  Tidak ada data transfer manual untuk filter ini.
                </td>
              </tr>
            )}

            {!loading &&
              paginatedItems.map((o, idx) => {
                const rowNumber = startIndex + idx + 1;
                const { label, cls, dot } = orderStatusInfo(o);
                const orderNo =
                  o.order_number ?? o.id.slice(0, 8).toUpperCase();

                return (
                  <tr
                    key={o.id}
                    className="hover:bg-admin-warmbg/40 transition-colors"
                  >
                    <td className="px-4 py-3.5 font-bold text-admin-textsecondary font-tabular">
                      {rowNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-admin-textprimary font-tabular">
                        #{orderNo}
                      </div>
                      <div className="text-[11px] text-admin-textsecondary">
                        Pembeli: {o.user?.name ?? "-"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-admin-textprimary font-tabular whitespace-nowrap">
                      {formatRupiah(o.total_price)}
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-admin-textsecondary whitespace-nowrap">
                      {formatDateTime(o.created_at)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${cls}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                        {label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onViewDetail(o)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[11px] font-bold cursor-pointer transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {hasProof(o) ? "Lihat Bukti" : "Detail"}
                      </button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Footer Info & Paginasi */}
      <div className="px-5 py-3.5 border-t border-admin-hairline bg-admin-surfacewhite flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-admin-textsecondary font-medium font-tabular">
          Menampilkan{" "}
          <span className="text-admin-textprimary font-bold">
            {items.length === 0 ? 0 : `${startIndex + 1}–${endIndex}`}
          </span>{" "}
          dari{" "}
          <span className="text-admin-textprimary font-bold">
            {items.length}
          </span>{" "}
          transaksi
        </span>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-admin-hairline bg-white text-admin-textprimary hover:bg-admin-warmbg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Sebelumnya
            </button>

            <span className="px-2.5 text-xs font-bold text-admin-textprimary font-tabular">
              Halaman {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-admin-hairline bg-white text-admin-textprimary hover:bg-admin-warmbg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Selanjutnya
            </button>
          </div>
        )}
      </div>
    </div>
  );
}