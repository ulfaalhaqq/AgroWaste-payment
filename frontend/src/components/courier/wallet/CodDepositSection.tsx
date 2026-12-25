"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Filter,
  Search,
  Upload,
} from "lucide-react";
import { getProductImageUrl } from "@/lib/api";
import { AdminBank, CodShipment } from "@/types/wallet";
import {
  codStatusInfo,
  deadlineInfo,
  formatDate,
  formatRupiah,
} from "@/utils/walletHelpers";

interface CodDepositSectionProps {
  loading: boolean;
  codShipments: CodShipment[];
  waitingCount: number;
  warnedCount: number;
  adminBank: AdminBank | null;
  depositNotice: string | null;
  onDismissNotice: () => void;
  onOpenDeposit: (shipment: CodShipment) => void;
}

type StatusFilter = "all" | "menunggu_setor" | "menunggu_verifikasi" | "selesai";
type SortOrder = "newest" | "oldest";

const ITEMS_PER_PAGE = 5;

export function CodDepositSection({
  loading,
  codShipments,
  waitingCount,
  warnedCount,
  adminBank,
  depositNotice,
  onDismissNotice,
  onOpenDeposit,
}: CodDepositSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [copied, setCopied] = useState(false);

  const rules = [
    { label: "Batas waktu setor", value: "Maks. 1x24 jam" },
    { label: "Metode setor", value: "Transfer Manual" },
    { label: "Biaya admin setor", value: "Gratis" },
    { label: "Keterlambatan", value: "Peringatan / Suspend" },
  ];

  const steps = [
    {
      num: 1,
      title: "Transfer uang tunai",
      desc: "Kirim nominal penuh dari pembeli COD ke rekening admin yang tertera di atas.",
    },
    {
      num: 2,
      title: "Unggah bukti transfer",
      desc: "Klik tombol Unggah Bukti pada baris pesanan terkait lalu kirim foto/screenshot struk.",
    },
    {
      num: 3,
      title: "Verifikasi admin",
      desc: "Admin memeriksa bukti setoran. Setelah disetujui, status berubah menjadi Selesai.",
    },
  ];

  const filteredShipments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return codShipments
      .filter((s) => {
        if (statusFilter !== "all" && s.cod_deposit_status !== statusFilter) {
          return false;
        }
        if (!q) return true;
        const orderNo = (
          s.order?.order_number ?? s.id.slice(0, 8)
        ).toLowerCase();
        const buyerName = (s.order?.user?.name ?? "").toLowerCase();
        const total = String(s.order?.total_price ?? "");
        return (
          orderNo.includes(q) || buyerName.includes(q) || total.includes(q)
        );
      })
      .sort((a, b) => {
        const timeA = a.cod_deadline
          ? new Date(a.cod_deadline).getTime()
          : 0;
        const timeB = b.cod_deadline
          ? new Date(b.cod_deadline).getTime()
          : 0;
        return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
      });
  }, [codShipments, searchQuery, statusFilter, sortOrder]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredShipments.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedShipments = filteredShipments.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const handleCopyAccount = async () => {
    if (!adminBank?.account_number) return;
    try {
      await navigator.clipboard.writeText(adminBank.account_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard tidak tersedia
    }
  };

  return (
    <div className="space-y-4">
      {/* Notifikasi / Peringatan */}
      {depositNotice && (
        <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-xs text-green-800 font-semibold flex justify-between gap-3">
          <span>{depositNotice}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            className="font-bold shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {warnedCount > 0 && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 font-semibold">
          Admin sudah mengirim peringatan untuk {warnedCount} setoran yang
          terlambat. Segera setor, atau akun Anda dapat disuspend.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Kolom Kiri: Tabel Setoran Uang COD */}
        <div className="lg:col-span-8 bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
          {/* Header & Toolbar Filter */}
          <div className="p-4 sm:p-5 border-b border-courier-hairline flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-col items-start gap-1.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-courier-textprimary">
                  Setoran Uang COD
                </h3>
                {waitingCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                    {waitingCount} perlu setor
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {filteredShipments.length} Transaksi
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
                  placeholder="Cari pesanan, pembeli..."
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
                  <option value="menunggu_setor">Perlu Disetor</option>
                  <option value="menunggu_verifikasi">Verifikasi</option>
                  <option value="selesai">Selesai</option>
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
                  <th className="py-3 px-4">PESANAN</th>
                  <th className="py-3 px-4">NOMINAL</th>
                  <th className="py-3 px-4">BATAS SETOR</th>
                  <th className="py-3 px-4 text-center">STATUS</th>
                  <th className="py-3 px-4 text-center">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-courier-hairline text-xs">
                {loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-courier-textsecondary animate-pulse"
                    >
                      Memuat data setoran COD...
                    </td>
                  </tr>
                )}

                {!loading && paginatedShipments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center">
                      <p className="text-sm font-bold text-courier-textprimary">
                        Tidak ada setoran COD
                      </p>
                      <p className="text-xs text-courier-textsecondary mt-1">
                        {searchQuery || statusFilter !== "all"
                          ? "Coba ubah kata kunci pencarian atau filter status."
                          : "Tugas setor muncul setelah pembeli mengonfirmasi pesanan COD yang Anda antar."}
                      </p>
                    </td>
                  </tr>
                )}

                {!loading &&
                  paginatedShipments.map((s, idx) => {
                    const { label, cls } = codStatusInfo(s.cod_deposit_status);
                    const dl =
                      s.cod_deposit_status === "menunggu_setor"
                        ? deadlineInfo(s.cod_deadline)
                        : null;
                    const orderNo =
                      s.order?.order_number ?? s.id.slice(0, 8).toUpperCase();

                    return (
                      <tr
                        key={s.id}
                        className="hover:bg-courier-warmbg/20 transition-colors"
                      >
                        <td className="py-4 px-4 text-center font-bold text-courier-textprimary">
                          {startIndex + idx + 1}
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-bold text-courier-textprimary">
                            #{orderNo}
                          </div>
                          <div className="text-[11px] text-courier-textsecondary mt-0.5">
                            Pembeli: {s.order?.user?.name ?? "-"}
                          </div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-courier-textprimary">
                            {formatRupiah(s.order?.total_price ?? 0)}
                          </div>
                          <div className="text-[11px] text-courier-textsecondary">
                            Wajib setor penuh
                          </div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          {s.cod_deadline ? (
                            <>
                              <div className="text-courier-textsecondary">
                                {formatDate(s.cod_deadline)}
                              </div>
                              {dl && (
                                <div
                                  className={`text-[11px] font-bold mt-0.5 ${
                                    dl.late ? "text-red-600" : "text-amber-700"
                                  }`}
                                >
                                  {dl.text}
                                </div>
                              )}
                            </>
                          ) : (
                            <span className="text-courier-textsecondary">-</span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                          >
                            {label}
                          </span>
                          {s.cod_deposit_status === "menunggu_verifikasi" && (
                            <p className="text-[10px] text-courier-textsecondary mt-1">
                              Dicek admin
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex flex-col items-center gap-1.5">
                            {s.cod_deposit_status === "menunggu_setor" && (
                              <button
                                type="button"
                                onClick={() => onOpenDeposit(s)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-courier-primary hover:bg-green-800 text-white text-xs font-bold transition-colors whitespace-nowrap"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                <span>Unggah Bukti</span>
                              </button>
                            )}
                            {s.cod_proof_path && (
                              <a
                                href={getProductImageUrl(s.cod_proof_path)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-colors whitespace-nowrap"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Lihat Bukti</span>
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {/* Footer Paginasi (Tampil jika data > 5) */}
          {!loading && filteredShipments.length > ITEMS_PER_PAGE && (
            <div className="px-4 sm:px-5 py-3 border-t border-courier-hairline bg-courier-warmbg/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <span className="text-courier-textsecondary">
                Menampilkan{" "}
                <strong className="text-courier-textprimary">
                  {startIndex + 1}–
                  {Math.min(
                    startIndex + ITEMS_PER_PAGE,
                    filteredShipments.length,
                  )}
                </strong>{" "}
                dari{" "}
                <strong className="text-courier-textprimary">
                  {filteredShipments.length}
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

        {/* Kolom Kanan: Rekening Tujuan + Aturan Setoran + Alur Setoran */}
        <div className="lg:col-span-4 space-y-5">
          {/* Rekening Tujuan Setoran (Admin) */}
          {adminBank && (
            <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-courier-hairline">
                <h3 className="text-base font-bold text-courier-textprimary">
                  Rekening Tujuan Setoran
                </h3>
              </div>
              <div className="p-5 space-y-3">
                <div className="rounded-xl bg-courier-warmbg/60 border border-courier-hairline p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider block">
                      {adminBank.bank_name}
                    </span>
                    <span className="text-base font-bold text-courier-textprimary tracking-wide block mt-0.5 truncate">
                      {adminBank.account_number}
                    </span>
                    <span className="text-xs text-courier-textsecondary block mt-0.5 truncate">
                      a.n. {adminBank.account_name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-courier-hairline bg-white hover:bg-courier-warmbg text-courier-textprimary text-xs font-bold transition-colors"
                    title="Salin nomor rekening"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-600">Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Aturan Setoran */}
          <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-courier-hairline">
              <h3 className="text-base font-bold text-courier-textprimary">
                Aturan Setoran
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

          {/* Alur Setoran */}
          <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-courier-hairline">
              <h3 className="text-base font-bold text-courier-textprimary">
                Alur Setoran COD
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
      </div>
    </div>
  );
}