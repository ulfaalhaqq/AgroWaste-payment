"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Search,
  X,
} from "lucide-react";
import { getProductImageUrl } from "@/lib/api";
import { Withdrawal } from "@/types/wallet";
import {
  formatDate,
  formatRupiah,
  MIN_WITHDRAWAL,
  WITHDRAWAL_COOLDOWN_HOURS,
  WITHDRAWAL_FEE,
  withdrawalStatusInfo,
} from "@/utils/walletHelpers";

interface WithdrawalHistorySectionProps {
  loading: boolean;
  withdrawals: Withdrawal[];
}

type StatusFilter = "all" | Withdrawal["status"];
type SortOrder = "newest" | "oldest";

const ITEMS_PER_PAGE = 5;

export function WithdrawalHistorySection({
  loading,
  withdrawals,
}: WithdrawalHistorySectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<Withdrawal | null>(null);

  const rules = [
    { label: "Minimal penarikan", value: formatRupiah(MIN_WITHDRAWAL) },
    { label: "Penarikan pertama tiap bulan", value: "Gratis" },
    { label: "Biaya penarikan berikutnya", value: formatRupiah(WITHDRAWAL_FEE) },
    { label: "Jeda antar penarikan", value: `${WITHDRAWAL_COOLDOWN_HOURS} jam` },
  ];

  const steps = [
    {
      num: 1,
      title: "Ajukan penarikan",
      desc: "Saldo langsung dikurangi sebesar nominal yang diajukan.",
    },
    {
      num: 2,
      title: "Admin memproses",
      desc: "Admin memeriksa dan mentransfer manual ke rekening Anda, maksimal 1x24 jam.",
    },
    {
      num: 3,
      title: "Selesai atau ditolak",
      desc: "Status berubah jadi Selesai. Jika ditolak, saldo dikembalikan penuh.",
    },
  ];

  const filteredWithdrawals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return withdrawals
      .filter((w) => {
        if (statusFilter !== "all" && w.status !== statusFilter) return false;
        if (!q) return true;
        return (
          w.bank_name.toLowerCase().includes(q) ||
          w.bank_account_number.toLowerCase().includes(q) ||
          w.bank_account_name.toLowerCase().includes(q) ||
          String(w.amount).includes(q)
        );
      })
      .sort((a, b) => {
        const diff =
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        return sortOrder === "newest" ? diff : -diff;
      });
  }, [withdrawals, searchQuery, statusFilter, sortOrder]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredWithdrawals.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedWithdrawals = filteredWithdrawals.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const getProofUrl = (w: Withdrawal) => {
    const path = w.proof_path ?? w.transfer_proof_path;
    return path ? getProductImageUrl(path) : null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Kolom Kiri: Tabel Riwayat Penarikan */}
      <div className="lg:col-span-8 bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
        {/* Header & Toolbar Filter */}
        <div className="p-4 sm:p-5 border-b border-courier-hairline flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-col items-start gap-1.5">
            <h3 className="text-base sm:text-lg font-bold text-courier-textprimary">
              Riwayat Penarikan
            </h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {filteredWithdrawals.length} Transaksi
            </span>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            {/* Search */}
            <div className="relative flex-1 sm:w-52 min-w-[150px]">
              <Search className="w-3.5 h-3.5 text-courier-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari bank, rekening, nomina..."
                className="w-full pl-8 pr-3 py-2 bg-courier-warmbg/40 border border-courier-hairline rounded-full text-xs text-courier-textprimary placeholder:text-courier-textsecondary focus:outline-none focus:ring-1 focus:ring-courier-primary"
              />
            </div>

            {/* Filter Status */}
            <div className="relative shrink-0">
              <Filter className="w-3.5 h-3.5 text-courier-textprimary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as StatusFilter)
                }
                className="pl-8 pr-7 py-2 bg-white border border-courier-textprimary/40 rounded-full text-xs font-semibold text-courier-textprimary focus:outline-none focus:ring-1 focus:ring-courier-primary cursor-pointer"
              >
                <option value="all">Semua Status</option>
                <option value="pending">Menunggu</option>
                <option value="diproses">Diproses</option>
                <option value="selesai">Selesai</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>

            {/* Sort Order */}
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) =>
                  prev === "newest" ? "oldest" : "newest",
                )
              }
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-courier-hairline hover:bg-courier-warmbg/60 rounded-full text-xs font-semibold text-courier-textprimary transition-colors"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>{sortOrder === "newest" ? "Terbaru" : "Terlama"}</span>
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[660px]">
            <thead>
              <tr className="bg-courier-warmbg/60 border-b border-courier-hairline text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider">
                <th className="py-3 px-4 w-12 text-center">NO</th>
                <th className="py-3 px-4">TANGGAL</th>
                <th className="py-3 px-4">NOMINAL</th>
                <th className="py-3 px-4">REKENING TUJUAN</th>
                <th className="py-3 px-4 text-center">STATUS</th>
                <th className="py-3 px-4 text-center">DETAIL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-courier-hairline text-xs">
              {loading && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-courier-textsecondary animate-pulse"
                  >
                    Memuat riwayat penarikan...
                  </td>
                </tr>
              )}

              {!loading && paginatedWithdrawals.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center">
                    <p className="text-sm font-bold text-courier-textprimary">
                      Tidak ada riwayat penarikan
                    </p>
                    <p className="text-xs text-courier-textsecondary mt-1">
                      {searchQuery || statusFilter !== "all"
                        ? "Coba ubah kata kunci pencarian atau filter status."
                        : "Saldo yang sudah masuk bisa ditarik kapan saja lewat tombol Tarik Saldo."}
                    </p>
                  </td>
                </tr>
              )}

              {!loading &&
                paginatedWithdrawals.map((w, idx) => {
                  const { label, cls } = withdrawalStatusInfo(w.status);
                  const proofUrl = getProofUrl(w);

                  return (
                    <tr
                      key={w.id}
                      className="hover:bg-courier-warmbg/20 transition-colors"
                    >
                      <td className="py-4 px-4 text-center font-bold text-courier-textprimary">
                        {startIndex + idx + 1}
                      </td>
                      <td className="py-4 px-4 text-courier-textsecondary whitespace-nowrap">
                        {formatDate(w.created_at)}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-courier-textprimary">
                          {formatRupiah(w.amount)}
                        </div>
                        <div className="text-[11px] text-courier-textsecondary mt-0.5">
                          Diterima{" "}
                          <span className="font-bold text-emerald-600">
                            {formatRupiah(w.net_amount)}
                          </span>
                        </div>
                        {Number(w.fee) > 0 && (
                          <div className="text-[11px] text-courier-textsecondary">
                            Biaya {formatRupiah(w.fee)}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-bold text-courier-textprimary">
                          {w.bank_name}
                        </div>
                        <div className="text-courier-textsecondary">
                          {w.bank_account_number}
                        </div>
                        <div className="text-courier-textsecondary text-[11px]">
                          a.n. {w.bank_account_name}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                        >
                          {label}
                        </span>
                        {w.status === "ditolak" && w.admin_note && (
                          <p className="text-[11px] text-red-600 font-medium mt-1.5 max-w-[150px] mx-auto leading-snug">
                            {w.admin_note}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4 text-center">
                        {proofUrl ? (
                          <button
                            type="button"
                            onClick={() => setSelected(w)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-colors whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Bukti TF</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelected(w)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-courier-hairline bg-courier-warmbg/50 hover:bg-courier-warmbg text-courier-textprimary text-xs font-bold transition-colors whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* Footer Paginasi (Tampil jika data > 5) */}
        {!loading && filteredWithdrawals.length > ITEMS_PER_PAGE && (
          <div className="px-4 sm:px-5 py-3 border-t border-courier-hairline bg-courier-warmbg/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <span className="text-courier-textsecondary">
              Menampilkan{" "}
              <strong className="text-courier-textprimary">
                {startIndex + 1}–
                {Math.min(
                  startIndex + ITEMS_PER_PAGE,
                  filteredWithdrawals.length,
                )}
              </strong>{" "}
              dari{" "}
              <strong className="text-courier-textprimary">
                {filteredWithdrawals.length}
              </strong>{" "}
              transaksi
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="p-1.5 rounded-lg border border-courier-hairline bg-white text-courier-textprimary hover:bg-courier-warmbg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-[28px] h-7 px-2 rounded-lg text-xs font-bold transition-colors ${
                      page === safePage
                        ? "bg-courier-primary text-white"
                        : "border border-courier-hairline bg-white text-courier-textsecondary hover:bg-courier-warmbg hover:text-courier-textprimary"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={safePage === totalPages}
                className="p-1.5 rounded-lg border border-courier-hairline bg-white text-courier-textprimary hover:bg-courier-warmbg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Halaman berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Kolom Kanan: Aturan Penarikan + Alur Penarikan */}
      <div className="lg:col-span-4 space-y-5">
        {/* Aturan Penarikan */}
        <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-courier-hairline">
            <h3 className="text-base font-bold text-courier-textprimary">
              Aturan Penarikan
            </h3>
          </div>
          <div className="divide-y divide-courier-hairline">
            {rules.map((r) => (
              <div
                key={r.label}
                className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
              >
                <span className="text-courier-textsecondary">{r.label}</span>
                <span className="font-bold text-courier-textprimary shrink-0">
                  {r.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Alur Penarikan */}
        <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-courier-hairline">
            <h3 className="text-base font-bold text-courier-textprimary">
              Alur Penarikan
            </h3>
          </div>
          <div className="p-5 space-y-4">
            {steps.map((s) => (
              <div key={s.num} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {s.num}
                </div>
                <div>
                  <div className="text-sm font-bold text-courier-textprimary">
                    {s.title}
                  </div>
                  <p className="text-xs text-courier-textsecondary mt-0.5 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Detail / Bukti TF */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-courier-surfacewhite w-full max-w-md rounded-2xl border border-courier-hairline overflow-hidden animate-fade-in">
            <div className="p-4 border-b border-courier-hairline flex items-center justify-between">
              <h4 className="font-bold text-courier-textprimary">
                Detail Penarikan
              </h4>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-courier-textsecondary hover:text-courier-textprimary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-courier-textsecondary">Tanggal</span>
                <span className="font-bold text-courier-textprimary">
                  {formatDate(selected.created_at)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-courier-textsecondary">Status</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    withdrawalStatusInfo(selected.status).cls
                  }`}
                >
                  {withdrawalStatusInfo(selected.status).label}
                </span>
              </div>
              <div className="border-t border-courier-hairline pt-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-courier-textsecondary">
                    Nominal Pengajuan
                  </span>
                  <span className="font-bold text-courier-textprimary">
                    {formatRupiah(selected.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-courier-textsecondary">Biaya Admin</span>
                  <span className="font-bold text-courier-textprimary">
                    {formatRupiah(selected.fee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-courier-textsecondary">
                    Dana Diterima
                  </span>
                  <span className="font-bold text-emerald-600 text-sm">
                    {formatRupiah(selected.net_amount)}
                  </span>
                </div>
              </div>
              <div className="border-t border-courier-hairline pt-3 space-y-1">
                <div className="text-courier-textsecondary text-[10px] font-bold uppercase tracking-wider">
                  Rekening Tujuan
                </div>
                <div className="font-bold text-courier-textprimary">
                  {selected.bank_name} · {selected.bank_account_number}
                </div>
                <div className="text-courier-textsecondary">
                  a.n. {selected.bank_account_name}
                </div>
              </div>
              {selected.admin_note && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-red-700">
                  <span className="font-bold block mb-0.5">Catatan Admin:</span>
                  {selected.admin_note}
                </div>
              )}
              {getProofUrl(selected) && (
                <div className="pt-2">
                  <a
                    href={getProofUrl(selected) as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-courier-primary hover:bg-green-800 text-white rounded-xl font-bold transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    Lihat Bukti Transfer
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}