"use client";

import React from "react";
import { ChevronDown, Eye, Filter, Search } from "lucide-react";
import {
  STATUS_FILTER_OPTIONS,
  Withdrawal,
  formatDate,
  formatRupiah,
  withdrawalStatusInfo,
} from "./walletHelpers";

interface WithdrawalHistorySectionProps {
  loading: boolean;
  totalRawCount: number;
  filteredCount: number;
  paginatedWithdrawals: Withdrawal[];
  searchQuery: string;
  onSearchChange: (v: string) => void;
  statusFilter: "" | Withdrawal["status"];
  onStatusFilterChange: (v: "" | Withdrawal["status"]) => void;
  sortOrder: "asc" | "desc";
  onToggleSort: () => void;
  safePage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onSelectWithdrawal: (w: Withdrawal) => void;
}

export function WithdrawalHistorySection({
  loading,
  totalRawCount,
  filteredCount,
  paginatedWithdrawals,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortOrder,
  onToggleSort,
  safePage,
  totalPages,
  pageSize,
  onPageChange,
  onSelectWithdrawal,
}: WithdrawalHistorySectionProps) {
  return (
    <div className="lg:col-span-8 bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-5 border-b border-seller-hairline flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
        <div className="flex flex-col items-start gap-1.5 shrink-0">
          <h3 className="text-base font-bold text-seller-textprimary leading-tight">
            Riwayat Penarikan
          </h3>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-seller-primary-light text-seller-semgreen border border-seller-semgreen/25 text-[11px] font-bold font-tabular">
            <span className="w-1.5 h-1.5 rounded-full bg-seller-semgreen" />
            {filteredCount} Transaksi
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-wrap">
          <div className="relative w-full sm:w-48">
            <Search className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari bank, rekening, nominal..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#F9F8F6] border border-seller-hairline rounded-xl text-xs text-seller-textprimary placeholder:text-seller-textsecondary/70 focus:outline-none focus:ring-1 focus:ring-seller-primary"
            />
          </div>

          <div className="relative w-full sm:w-36">
            <Filter className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) =>
                onStatusFilterChange(
                  e.target.value as "" | Withdrawal["status"],
                )
              }
              aria-label="Filter Status Penarikan"
              className="w-full appearance-none pl-8 pr-7 py-1.5 bg-[#F9F8F6] border border-seller-hairline rounded-xl text-xs font-semibold text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
            >
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>

          <button
            type="button"
            onClick={onToggleSort}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#F4F1EA] border border-seller-hairline rounded-xl text-xs font-bold text-seller-textprimary transition-colors shrink-0 cursor-pointer"
            title="Urutkan berdasarkan tanggal penarikan"
          >
            <svg
              className="w-3.5 h-3.5 text-seller-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {sortOrder === "asc" ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4h13M3 8h9M3 12h5m6 8V4m0 16l-4-4m4 4l4-4"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4h5m-5 4h9m-9 4h13M16 4v16m0-16l-4 4m4-4l4 4"
                />
              )}
            </svg>
            {sortOrder === "asc" ? "Terlama" : "Terbaru"}
          </button>
        </div>
      </div>

      {/* State Loading / Kosong */}
      {loading && (
        <div className="px-5 py-10 text-center text-seller-textsecondary text-xs animate-pulse bg-white">
          Memuat riwayat...
        </div>
      )}
      {!loading && totalRawCount === 0 && (
        <div className="px-5 py-10 text-center bg-white">
          <p className="text-sm font-bold text-seller-textprimary">
            Belum ada penarikan
          </p>
          <p className="text-xs text-seller-textsecondary mt-1">
            Saldo hasil penjualan bisa ditarik lewat tombol Tarik Saldo.
          </p>
        </div>
      )}
      {!loading && totalRawCount > 0 && paginatedWithdrawals.length === 0 && (
        <div className="px-5 py-10 text-center bg-white">
          <p className="text-sm font-bold text-seller-textprimary">
            Tidak ada transaksi yang cocok
          </p>
          <p className="text-xs text-seller-textsecondary mt-1">
            Coba ubah filter status atau kata kunci pencarian.
          </p>
        </div>
      )}

      {/* Tampilan Mobile: Card List */}
      {!loading && paginatedWithdrawals.length > 0 && (
        <div className="md:hidden divide-y divide-seller-hairline bg-white">
          {paginatedWithdrawals.map((w, index) => {
            const rowNumber = (safePage - 1) * pageSize + index + 1;
            const { label, cls } = withdrawalStatusInfo(w.status);
            return (
              <div
                key={w.id}
                onClick={() => onSelectWithdrawal(w)}
                className="p-4 space-y-3 hover:bg-seller-warmbg/30 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-seller-textsecondary font-tabular">
                      #{rowNumber} · {formatDate(w.created_at)}
                    </span>
                    <div className="font-bold text-base text-seller-textprimary font-tabular mt-0.5">
                      {formatRupiah(w.amount)}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider shrink-0 ${cls}`}
                  >
                    {label}
                  </span>
                </div>

                <div className="text-xs space-y-0.5 bg-[#F9F8F6] rounded-xl p-3 border border-seller-hairline/70">
                  <div className="flex items-center justify-between">
                    <span className="text-seller-textsecondary">
                      Diterima bersih
                    </span>
                    <span className="font-bold text-seller-semgreen font-tabular">
                      {formatRupiah(w.net_amount)}
                    </span>
                  </div>
                  {Number(w.fee) > 0 && (
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-seller-textsecondary">
                        Biaya admin
                      </span>
                      <span className="text-seller-textsecondary font-tabular">
                        {formatRupiah(w.fee)}
                      </span>
                    </div>
                  )}
                  <div className="pt-1.5 mt-1.5 border-t border-seller-hairline/70">
                    <span className="font-semibold text-seller-textprimary">
                      {w.bank_name}
                    </span>{" "}
                    <span className="text-seller-textsecondary">
                      · {w.bank_account_number} a.n. {w.bank_account_name}
                    </span>
                  </div>
                </div>

                {w.status === "ditolak" && w.admin_note && (
                  <p className="text-[11px] text-red-600 leading-snug">
                    Alasan: {w.admin_note}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectWithdrawal(w);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                      w.transfer_proof_url
                        ? "bg-seller-primary-light/60 border-seller-semgreen/30 text-seller-semgreen hover:bg-seller-primary-light"
                        : "bg-seller-warmbg/70 border-seller-hairline text-seller-textprimary hover:bg-seller-warmbg"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    {w.transfer_proof_url ? "Lihat Bukti TF" : "Lihat Detail"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tampilan Desktop: Tabel 6 Kolom */}
      {!loading && paginatedWithdrawals.length > 0 && (
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9F8F6] text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider border-b border-seller-hairline">
              <tr>
                <th className="pl-4 pr-2 py-3 w-10 text-center">No</th>
                <th className="px-3 py-3 whitespace-nowrap">Tanggal</th>
                <th className="px-3 py-3">Nominal</th>
                <th className="px-3 py-3 min-w-[175px]">Rekening Tujuan</th>
                <th className="px-3 py-3 text-center">Status</th>
                <th className="pl-2 pr-4 py-3 text-center w-28">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-seller-hairline bg-white">
              {paginatedWithdrawals.map((w, index) => {
                const rowNumber = (safePage - 1) * pageSize + index + 1;
                const { label, cls } = withdrawalStatusInfo(w.status);
                return (
                  <tr
                    key={w.id}
                    onClick={() => onSelectWithdrawal(w)}
                    className="hover:bg-seller-warmbg/30 transition-colors align-middle cursor-pointer"
                  >
                    <td className="pl-4 pr-2 py-4 text-xs font-bold text-seller-textsecondary font-tabular text-center whitespace-nowrap">
                      {rowNumber}
                    </td>
                    <td className="px-3 py-4 text-xs text-seller-textsecondary whitespace-nowrap">
                      {formatDate(w.created_at)}
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <div className="font-bold text-seller-textprimary font-tabular">
                        {formatRupiah(w.amount)}
                      </div>
                      <div className="text-[11px] text-seller-textsecondary font-tabular mt-0.5">
                        Diterima{" "}
                        <span className="font-bold text-seller-semgreen">
                          {formatRupiah(w.net_amount)}
                        </span>
                      </div>
                      {Number(w.fee) > 0 && (
                        <div className="text-[11px] text-seller-textsecondary font-tabular">
                          Biaya {formatRupiah(w.fee)}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-4 text-xs">
                      <div className="font-semibold text-seller-textprimary">
                        {w.bank_name}
                      </div>
                      <div className="text-seller-textsecondary font-tabular mt-0.5">
                        {w.bank_account_number}
                      </div>
                      <div className="text-seller-textsecondary">
                        a.n. {w.bank_account_name}
                      </div>
                    </td>
                    <td className="px-3 py-4 text-center">
                      <div className="inline-flex flex-col items-center gap-1">
                        <span
                          className={`inline-block min-w-[82px] text-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                        >
                          {label}
                        </span>
                        {w.status === "ditolak" && w.admin_note && (
                          <p className="text-[11px] text-red-600 leading-snug max-w-[145px] whitespace-normal text-center">
                            {w.admin_note}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="pl-2 pr-4 py-4 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectWithdrawal(w);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          w.transfer_proof_url
                            ? "bg-seller-primary-light/60 border-seller-semgreen/30 text-seller-semgreen hover:bg-seller-primary-light"
                            : "bg-seller-warmbg/70 border-seller-hairline text-seller-textprimary hover:bg-seller-warmbg"
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        {w.transfer_proof_url ? "Bukti TF" : "Detail"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Paginasi */}
      {!loading && filteredCount > pageSize && (
        <div className="px-5 py-3.5 border-t border-seller-hairline bg-[#F9F8F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-seller-textsecondary">
          <span className="font-tabular">
            Menampilkan {(safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filteredCount)} dari {filteredCount}{" "}
            transaksi
          </span>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, safePage - 1))}
              disabled={safePage <= 1}
              className="px-3 py-1.5 rounded-lg bg-seller-surfacewhite border border-seller-hairline font-bold text-seller-textprimary hover:bg-seller-warmbg transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Sebelumnya
            </button>
            <span className="px-2 font-bold text-seller-textprimary font-tabular">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
              disabled={safePage >= totalPages}
              className="px-3 py-1.5 rounded-lg bg-seller-surfacewhite border border-seller-hairline font-bold text-seller-textprimary hover:bg-seller-warmbg transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}