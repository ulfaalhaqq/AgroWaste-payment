"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle,
  ChevronDown,
  Clock,
  ExternalLink,
  Eye,
  FileImage,
  Filter,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Withdrawal {
  id: string;
  amount: string | number;
  fee: string | number;
  net_amount: string | number;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  status: "pending" | "diproses" | "selesai" | "ditolak";
  admin_note: string | null;
  transfer_proof_path?: string | null;
  transfer_proof_url?: string | null;
  processed_at?: string | null;
  created_at: string;
}

interface WalletData {
  balance: number;
  withdrawals: Withdrawal[];
}

// ---- Aturan bisnis penarikan (samakan dengan validasi di backend) ----
const MIN_WITHDRAWAL = 20000;
const WITHDRAWAL_COOLDOWN_HOURS = 24;
const WITHDRAWAL_FEE = 2500;
// Backend hanya menghitung penarikan berstatus ini untuk jeda 24 jam dan
// penarikan gratis pertama tiap bulan (yang "ditolak" tidak dihitung).
const COUNTED_STATUSES = ["pending", "diproses", "selesai"];

const STATUS_FILTER_OPTIONS: Array<{
  value: "" | Withdrawal["status"];
  label: string;
}> = [
  { value: "", label: "Semua Status" },
  { value: "pending", label: "Menunggu" },
  { value: "diproses", label: "Diproses" },
  { value: "selesai", label: "Selesai" },
  { value: "ditolak", label: "Ditolak" },
];

function formatRupiah(n: string | number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n));
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(d));
}

// Badge status: tiap status dapat warna & label sendiri
function withdrawalStatusInfo(status: Withdrawal["status"]) {
  switch (status) {
    case "pending":
      return { label: "MENUNGGU", cls: "bg-amber-100 text-amber-700" };
    case "diproses":
      return { label: "DIPROSES", cls: "bg-blue-100 text-blue-700" };
    case "selesai":
      return {
        label: "SELESAI",
        cls: "bg-seller-primary-light text-seller-semgreen",
      };
    case "ditolak":
      return { label: "DITOLAK", cls: "bg-red-100 text-red-700" };
    default:
      return { label: status, cls: "bg-[#EAE6E1] text-seller-textsecondary" };
  }
}

export default function SellerWalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<Withdrawal | null>(null);

  const [amount, setAmount] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const PAGE_SIZE = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | Withdrawal["status"]>(
    "",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchWallet = () => {
    apiFetch("/wallet")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success) setWallet(json.data as WalletData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const resetForm = () => {
    setAmount("");
    setBankName("");
    setBankAccountNumber("");
    setBankAccountName("");
    setFormError(null);
  };

  const withdrawals = wallet?.withdrawals ?? [];
  const countedWithdrawals = withdrawals.filter((w) =>
    COUNTED_STATUSES.includes(w.status),
  );

  const filteredWithdrawals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = withdrawals.filter((w) => {
      if (statusFilter && w.status !== statusFilter) {
        return false;
      }
      if (!q) return true;

      const { label } = withdrawalStatusInfo(w.status);
      const haystack = [
        w.bank_name,
        w.bank_account_number,
        w.bank_account_name,
        w.status,
        label,
        w.admin_note ?? "",
        String(w.amount),
        String(w.net_amount),
        formatRupiah(w.amount),
        formatDate(w.created_at),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });

    return [...filtered].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortOrder === "asc" ? diff : -diff;
    });
  }, [withdrawals, searchQuery, statusFilter, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredWithdrawals.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedWithdrawals = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredWithdrawals.slice(start, start + PAGE_SIZE);
  }, [filteredWithdrawals, safePage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortOrder, withdrawals.length]);

  // Penarikan TERAKHIR berdasarkan created_at (urutan dari API tidak dijamin
  // terbaru duluan), dipakai untuk mengecek jeda minimal 24 jam.
  const getLastWithdrawal = (): Withdrawal | null => {
    if (countedWithdrawals.length === 0) return null;
    return [...countedWithdrawals].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )[0];
  };

  // Jumlah penarikan BULAN INI (bulan & tahun kalender berjalan) untuk
  // menentukan penarikan berikutnya gratis (ke-1) atau kena biaya (ke-2 dst).
  const withdrawalCountThisMonth = countedWithdrawals.filter((w) => {
    const d = new Date(w.created_at);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    );
  }).length;

  const isNextWithdrawalFree = withdrawalCountThisMonth === 0;
  // Hanya estimasi tampilan; fee final dihitung ulang oleh backend.
  const estimatedFee = isNextWithdrawalFree ? 0 : WITHDRAWAL_FEE;

  // Statistik ringkas
  const inProgress = withdrawals.filter(
    (w) => w.status === "pending" || w.status === "diproses",
  );
  const inProgressTotal = inProgress.reduce(
    (acc, w) => acc + Number(w.amount || 0),
    0,
  );
  const done = withdrawals.filter((w) => w.status === "selesai");
  const doneTotal = done.reduce((acc, w) => acc + Number(w.net_amount || 0), 0);

  const handleSubmitWithdraw = async () => {
    setFormError(null);

    if (!amount || !bankName || !bankAccountNumber || !bankAccountName) {
      setFormError("Semua kolom wajib diisi.");
      return;
    }

    const numericAmount = Number(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setFormError("Masukkan nominal penarikan yang valid.");
      return;
    }

    // Aturan: minimal penarikan Rp 20.000
    if (numericAmount < MIN_WITHDRAWAL) {
      setFormError(`Minimal penarikan adalah ${formatRupiah(MIN_WITHDRAWAL)}.`);
      return;
    }

    // Saldo harus cukup untuk nominal yang diajukan
    if (wallet && numericAmount > wallet.balance) {
      setFormError(
        `Saldo Anda tidak mencukupi. Saldo tersedia: ${formatRupiah(
          wallet.balance,
        )}.`,
      );
      return;
    }

    // Aturan: jeda minimal 24 jam antar penarikan
    const lastWithdrawal = getLastWithdrawal();
    if (lastWithdrawal) {
      const hoursSinceLast =
        (Date.now() - new Date(lastWithdrawal.created_at).getTime()) /
        (1000 * 60 * 60);
      if (hoursSinceLast < WITHDRAWAL_COOLDOWN_HOURS) {
        const remainingHours = Math.ceil(
          WITHDRAWAL_COOLDOWN_HOURS - hoursSinceLast,
        );
        setFormError(
          `Anda baru bisa menarik saldo lagi dalam ${remainingHours} jam (jeda minimal 24 jam antar penarikan).`,
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/wallet/withdraw", {
        method: "POST",
        body: JSON.stringify({
          amount: numericAmount,
          bank_name: bankName,
          bank_account_number: bankAccountNumber,
          bank_account_name: bankAccountName,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setFormError(json.message ?? "Gagal mengajukan penarikan.");
        return;
      }

      setIsModalOpen(false);
      resetForm();
      fetchWallet();
      setIsSuccessModalOpen(true);
    } catch {
      setFormError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const rules = [
    { label: "Minimal penarikan", value: formatRupiah(MIN_WITHDRAWAL) },
    { label: "Penarikan pertama tiap bulan", value: "Gratis" },
    {
      label: "Biaya penarikan berikutnya",
      value: formatRupiah(WITHDRAWAL_FEE),
    },
    {
      label: "Jeda antar penarikan",
      value: `${WITHDRAWAL_COOLDOWN_HOURS} jam`,
    },
  ];

  const steps = [
    {
      title: "Ajukan penarikan",
      desc: "Saldo langsung dikurangi sebesar nominal yang diajukan.",
    },
    {
      title: "Admin memproses",
      desc: "Admin memeriksa dan mentransfer manual ke rekening Anda, maksimal 1x24 jam.",
    },
    {
      title: "Selesai atau ditolak",
      desc: "Status berubah jadi Selesai. Jika ditolak, saldo dikembalikan penuh.",
    },
  ];

  return (
    <>
      <div className="space-y-6 animate-fade-in pb-10">
        {/* Header */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-seller-textprimary mb-1">
            Saldo & Penarikan
          </h2>
          <p className="text-xs sm:text-sm text-seller-textsecondary">
            Kelola saldo hasil penjualan dan ajukan penarikan ke rekening bank
            Anda.
          </p>
        </div>

        {/* Baris ringkasan: saldo (2 kolom) + 2 kartu statistik */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Saldo */}
          <div className="sm:col-span-2 bg-seller-primary rounded-2xl p-6 text-white relative overflow-hidden shadow-lg shadow-seller-primary/20 flex flex-col sm:flex-row sm:items-stretch justify-between gap-6">
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white opacity-5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-col justify-between gap-5 relative">
              <div>
                <span className="flex items-center gap-2 text-xs font-bold text-white/70 uppercase tracking-wider mb-2">
                  <Wallet className="w-4 h-4" />
                  Saldo Tersedia
                </span>
                <span className="text-3xl sm:text-4xl xl:text-5xl font-bold tracking-tight font-tabular block">
                  {loading ? "..." : formatRupiah(wallet?.balance ?? 0)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="self-start px-6 py-3 bg-white text-seller-primary rounded-xl font-bold text-sm shadow-sm hover:bg-gray-50 transition-colors"
              >
                Tarik Saldo
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-1 gap-3 sm:min-w-[180px] relative">
              <div className="bg-white/10 rounded-xl px-4 py-3 flex flex-col justify-center">
                <span className="text-[10px] font-bold text-white/70 uppercase tracking-wider">
                  Penarikan bulan ini
                </span>
                <span className="text-lg font-bold">
                  {withdrawalCountThisMonth}x
                </span>
              </div>
              <div className="bg-white/10 rounded-xl px-4 py-3 flex flex-col justify-center">
                <span className="text-[10px] font-bold text-white/70 uppercase tracking-wider">
                  Biaya penarikan berikutnya
                </span>
                <span className="text-lg font-bold font-tabular">
                  {isNextWithdrawalFree ? "Gratis" : formatRupiah(estimatedFee)}
                </span>
              </div>
            </div>
          </div>

          {/* Sedang diproses */}
          <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider">
                Sedang Diproses
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-seller-textprimary">
                {loading ? "..." : inProgress.length}
              </div>
              <div className="text-xs text-seller-textsecondary mt-1 font-tabular">
                Total {formatRupiah(inProgressTotal)}
              </div>
              <div className="text-[11px] text-seller-textsecondary mt-1.5">
                Menunggu transfer dari admin
              </div>
            </div>
          </div>

          {/* Total diterima */}
          <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider">
                Total Diterima
              </span>
              <div className="w-8 h-8 rounded-xl bg-seller-primary-light text-seller-semgreen flex items-center justify-center">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-seller-textprimary">
                {loading ? "..." : done.length}
                <span className="text-sm font-semibold text-seller-textsecondary">
                  {" "}
                  penarikan
                </span>
              </div>
              <div className="text-xs text-seller-textsecondary mt-1 font-tabular">
                Total {formatRupiah(doneTotal)}
              </div>
              <div className="text-[11px] text-seller-textsecondary mt-1.5">
                Sudah masuk ke rekening Anda
              </div>
            </div>
          </div>
        </div>

        {/* Baris utama: riwayat (kiri) + aturan & alur (kanan) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Riwayat Penarikan */}
          <div className="lg:col-span-8 bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-seller-hairline flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
              {/* Judul + Button/Badge Hijau Total Transaksi di bawahnya */}
              <div className="flex flex-col items-start gap-1.5 shrink-0">
                <h3 className="text-base font-bold text-seller-textprimary leading-tight">
                  Riwayat Penarikan
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-seller-primary-light text-seller-semgreen border border-seller-semgreen/25 text-[11px] font-bold font-tabular">
                  <span className="w-1.5 h-1.5 rounded-full bg-seller-semgreen" />
                  {filteredWithdrawals.length} Transaksi
                </span>
              </div>

              {/* Filter Pencarian, Filter Status, & Urutkan */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-wrap">
                <div className="relative w-full sm:w-48">
                  <Search className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari bank, rekening, nominal..."
                    className="w-full pl-8 pr-3 py-1.5 bg-[#F9F8F6] border border-seller-hairline rounded-xl text-xs text-seller-textprimary placeholder:text-seller-textsecondary/70 focus:outline-none focus:ring-1 focus:ring-seller-primary"
                  />
                </div>

                {/* Filter Status */}
                <div className="relative w-full sm:w-36">
                  <Filter className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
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
                  onClick={() =>
                    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
                  }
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

            {/* State Loading / Kosong (Desktop & Mobile) */}
            {loading && (
              <div className="px-5 py-10 text-center text-seller-textsecondary text-xs animate-pulse bg-white">
                Memuat riwayat...
              </div>
            )}
            {!loading && withdrawals.length === 0 && (
              <div className="px-5 py-10 text-center bg-white">
                <p className="text-sm font-bold text-seller-textprimary">
                  Belum ada penarikan
                </p>
                <p className="text-xs text-seller-textsecondary mt-1">
                  Saldo hasil penjualan bisa ditarik lewat tombol Tarik Saldo.
                </p>
              </div>
            )}
            {!loading &&
              withdrawals.length > 0 &&
              paginatedWithdrawals.length === 0 && (
                <div className="px-5 py-10 text-center bg-white">
                  <p className="text-sm font-bold text-seller-textprimary">
                    Tidak ada transaksi yang cocok
                  </p>
                  <p className="text-xs text-seller-textsecondary mt-1">
                    Coba ubah filter status atau kata kunci pencarian.
                  </p>
                </div>
              )}

            {/* Tampilan Mobile: Card List (< md) */}
            {!loading && paginatedWithdrawals.length > 0 && (
              <div className="md:hidden divide-y divide-seller-hairline bg-white">
                {paginatedWithdrawals.map((w, index) => {
                  const rowNumber = (safePage - 1) * PAGE_SIZE + index + 1;
                  const { label, cls } = withdrawalStatusInfo(w.status);
                  return (
                    <div
                      key={w.id}
                      onClick={() => setSelectedWithdrawal(w)}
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
                            setSelectedWithdrawal(w);
                          }}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                            w.transfer_proof_url
                              ? "bg-seller-primary-light/60 border-seller-semgreen/30 text-seller-semgreen hover:bg-seller-primary-light"
                              : "bg-seller-warmbg/70 border-seller-hairline text-seller-textprimary hover:bg-seller-warmbg"
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          {w.transfer_proof_url
                            ? "Lihat Bukti TF"
                            : "Lihat Detail"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tampilan Desktop: Tabel 6 Kolom Proporsional (>= md) */}
            {!loading && paginatedWithdrawals.length > 0 && (
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F9F8F6] text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider border-b border-seller-hairline">
                    <tr>
                      <th className="pl-4 pr-2 py-3 w-10 text-center">No</th>
                      <th className="px-3 py-3 whitespace-nowrap">Tanggal</th>
                      <th className="px-3 py-3">Nominal</th>
                      <th className="px-3 py-3 min-w-[175px]">
                        Rekening Tujuan
                      </th>
                      <th className="px-3 py-3 text-center">Status</th>
                      <th className="pl-2 pr-4 py-3 text-center w-28">
                        Detail
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-seller-hairline bg-white">
                    {paginatedWithdrawals.map((w, index) => {
                      const rowNumber = (safePage - 1) * PAGE_SIZE + index + 1;
                      const { label, cls } = withdrawalStatusInfo(w.status);
                      return (
                        <tr
                          key={w.id}
                          onClick={() => setSelectedWithdrawal(w)}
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
                                setSelectedWithdrawal(w);
                              }}
                              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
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

            {!loading && filteredWithdrawals.length > PAGE_SIZE && (
              <div className="px-5 py-3.5 border-t border-seller-hairline bg-[#F9F8F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-seller-textsecondary">
                <span className="font-tabular">
                  Menampilkan {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(
                    safePage * PAGE_SIZE,
                    filteredWithdrawals.length,
                  )}{" "}
                  dari {filteredWithdrawals.length} transaksi
                </span>
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    className="px-3 py-1.5 rounded-lg bg-seller-surfacewhite border border-seller-hairline font-bold text-seller-textprimary hover:bg-seller-warmbg transition-colors disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Sebelumnya
                  </button>
                  <span className="px-2 font-bold text-seller-textprimary font-tabular">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage >= totalPages}
                    className="px-3 py-1.5 rounded-lg bg-seller-surfacewhite border border-seller-hairline font-bold text-seller-textprimary hover:bg-seller-warmbg transition-colors disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Kolom kanan: ikut terbawa saat riwayat panjang di-scroll */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
            {/* Aturan penarikan */}
            <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-seller-hairline">
                <h3 className="text-base font-bold text-seller-textprimary">
                  Aturan Penarikan
                </h3>
              </div>
              <div className="divide-y divide-seller-hairline">
                {rules.map((r) => (
                  <div
                    key={r.label}
                    className="px-5 py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-seller-textsecondary">{r.label}</span>
                    <span className="font-bold text-seller-textprimary font-tabular">
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alur penarikan */}
            <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-seller-hairline">
                <h3 className="text-base font-bold text-seller-textprimary">
                  Alur Penarikan
                </h3>
              </div>
              <div className="p-5 space-y-4">
                {steps.map((s, i) => (
                  <div key={s.title} className="flex gap-3">
                    <div className="w-6 h-6 shrink-0 rounded-full bg-seller-primary-light text-seller-semgreen text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-seller-textprimary">
                        {s.title}
                      </div>
                      <div className="text-xs text-seller-textsecondary leading-relaxed">
                        {s.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Detail Penarikan & Foto Bukti Transfer Admin */}
      {selectedWithdrawal && (
        <div
          onClick={() => setSelectedWithdrawal(null)}
          className="fixed inset-0 bg-black/45 flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-seller-surfacewhite w-full max-w-lg rounded-2xl border border-seller-hairline overflow-hidden animate-fade-in flex flex-col max-h-[92vh] shadow-xl"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-seller-hairline flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-base text-seller-textprimary">
                  Detail Penarikan Saldo
                </h3>
                <p className="text-[11px] text-seller-textsecondary mt-0.5">
                  Diajukan {formatDate(selectedWithdrawal.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWithdrawal(null)}
                className="p-1.5 rounded-lg text-seller-textsecondary hover:text-seller-textprimary hover:bg-seller-warmbg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-4">
              {/* Status & Waktu Diproses */}
              <div className="flex items-center justify-between bg-[#F9F8F6] border border-seller-hairline rounded-xl px-4 py-3">
                <div>
                  <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block">
                    Status Penarikan
                  </span>
                  {selectedWithdrawal.processed_at && (
                    <span className="text-[11px] text-seller-textsecondary">
                      Diproses: {formatDate(selectedWithdrawal.processed_at)}
                    </span>
                  )}
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${
                    withdrawalStatusInfo(selectedWithdrawal.status).cls
                  }`}
                >
                  {withdrawalStatusInfo(selectedWithdrawal.status).label}
                </span>
              </div>

              {/* Rincian Nominal */}
              <div className="border border-seller-hairline rounded-xl divide-y divide-seller-hairline text-xs">
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-seller-textsecondary">
                    Nominal Diajukan
                  </span>
                  <span className="font-bold text-seller-textprimary font-tabular">
                    {formatRupiah(selectedWithdrawal.amount)}
                  </span>
                </div>
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="text-seller-textsecondary">Biaya Admin</span>
                  <span className="font-semibold text-seller-textprimary font-tabular">
                    {Number(selectedWithdrawal.fee) > 0
                      ? formatRupiah(selectedWithdrawal.fee)
                      : "Gratis (Rp 0)"}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between bg-seller-primary-light/30">
                  <span className="font-bold text-seller-textprimary">
                    Total Diterima
                  </span>
                  <span className="font-bold text-sm text-seller-semgreen font-tabular">
                    {formatRupiah(selectedWithdrawal.net_amount)}
                  </span>
                </div>
              </div>

              {/* Rekening Tujuan */}
              <div className="border border-seller-hairline rounded-xl p-4 space-y-1.5 text-xs">
                <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider block">
                  Rekening Tujuan
                </span>
                <div className="font-bold text-sm text-seller-textprimary">
                  {selectedWithdrawal.bank_name}
                </div>
                <div className="text-seller-textsecondary font-tabular">
                  {selectedWithdrawal.bank_account_number} · a.n.{" "}
                  <span className="font-semibold text-seller-textprimary">
                    {selectedWithdrawal.bank_account_name}
                  </span>
                </div>
              </div>

              {/* Catatan Admin (jika ada) */}
              {selectedWithdrawal.admin_note && (
                <div
                  className={`rounded-xl p-3.5 border text-xs ${
                    selectedWithdrawal.status === "ditolak"
                      ? "bg-red-50 border-red-200 text-red-700"
                      : "bg-[#F9F8F6] border-seller-hairline text-seller-textprimary"
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider block mb-1 opacity-75">
                    Catatan Admin
                  </span>
                  <p className="leading-relaxed">
                    {selectedWithdrawal.admin_note}
                  </p>
                </div>
              )}

              {/* Foto Bukti Transfer dari Admin */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider">
                    Bukti Transfer dari Admin
                  </span>
                  {selectedWithdrawal.transfer_proof_url && (
                    <a
                      href={selectedWithdrawal.transfer_proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-seller-primary hover:underline"
                    >
                      Buka Ukuran Penuh
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {selectedWithdrawal.transfer_proof_url ? (
                  <div className="border border-seller-hairline rounded-xl overflow-hidden bg-[#F9F8F6]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedWithdrawal.transfer_proof_url}
                      alt="Bukti Transfer Admin"
                      className="w-full max-h-80 object-contain mx-auto"
                    />
                  </div>
                ) : (
                  <div className="border border-dashed border-seller-hairline rounded-xl p-6 text-center bg-[#F9F8F6]/60">
                    <FileImage className="w-7 h-7 text-seller-textsecondary/50 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-seller-textprimary">
                      {selectedWithdrawal.status === "selesai"
                        ? "Foto bukti transfer belum tersedia"
                        : selectedWithdrawal.status === "ditolak"
                          ? "Tidak ada bukti transfer karena penarikan ditolak"
                          : "Bukti transfer akan tampil setelah admin menyelesaikan transfer"}
                    </p>
                    <p className="text-[11px] text-seller-textsecondary mt-0.5">
                      {selectedWithdrawal.status === "selesai"
                        ? "Transaksi ini diproses sebelum fitur unggah bukti transfer diaktifkan."
                        : "Admin akan mengunggah bukti transfer saat menyetujui penarikan."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-seller-hairline flex justify-end bg-[#F9F8F6] shrink-0">
              <button
                type="button"
                onClick={() => setSelectedWithdrawal(null)}
                className="px-5 py-2 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-xl text-xs font-bold transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tarik Saldo */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-seller-surfacewhite w-full max-w-md rounded-2xl border border-seller-hairline overflow-hidden animate-fade-in flex flex-col max-h-[92vh]">
            {/* Header - tetap */}
            <div className="p-4 border-b border-seller-hairline flex justify-between items-center shrink-0">
              <h3 className="font-bold text-seller-textprimary">Tarik Saldo</h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                className="text-seller-textsecondary hover:text-seller-textprimary"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Body - scroll */}
            <div className="p-5 overflow-y-auto space-y-4">
              <div>
                <h4 className="text-sm font-bold text-seller-textprimary mb-1.5">
                  Penarikan Saldo
                </h4>
                <p className="text-xs text-seller-textsecondary leading-relaxed">
                  Minimal penarikan Rp 20.000. Penarikan pertama tiap bulan
                  gratis, penarikan berikutnya dikenakan biaya admin Rp 2.500.
                  Jeda minimal 24 jam antar penarikan.
                </p>
              </div>

              {/* Info biaya admin real-time berdasarkan riwayat bulan ini */}
              <div
                className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between ${
                  isNextWithdrawalFree
                    ? "bg-emerald-50 text-seller-semgreen border border-emerald-100"
                    : "bg-amber-50 text-amber-700 border border-amber-100"
                }`}
              >
                <span>
                  {isNextWithdrawalFree
                    ? "Penarikan ini GRATIS (penarikan ke-1 bulan ini)"
                    : `Penarikan ke-${withdrawalCountThisMonth + 1} bulan ini`}
                </span>
                <span className="font-tabular">
                  {isNextWithdrawalFree
                    ? "Rp 0"
                    : `Biaya ${formatRupiah(estimatedFee)}`}
                </span>
              </div>

              {formError && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
                  Nominal Penarikan
                </label>
                <input
                  type="number"
                  min={MIN_WITHDRAWAL}
                  placeholder="Minimal Rp 20.000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
                />
                {wallet && (
                  <p className="text-[10px] text-seller-textsecondary mt-1">
                    Saldo tersedia: {formatRupiah(wallet.balance)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
                  Nama Bank
                </label>
                <input
                  type="text"
                  placeholder="Contoh: BCA, Mandiri, BRI"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
                  Nomor Rekening
                </label>
                <input
                  type="text"
                  placeholder="1234567890"
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
                  Nama Pemilik Rekening
                </label>
                <input
                  type="text"
                  placeholder="Sesuai buku tabungan"
                  value={bankAccountName}
                  onChange={(e) => setBankAccountName(e.target.value)}
                  className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
                />
              </div>
            </div>

            {/* Footer - tetap */}
            <div className="p-4 border-t border-seller-hairline flex justify-end gap-3 bg-[#F9F8F6] shrink-0">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
                disabled={submitting}
                className="px-4 py-2 text-xs font-bold text-seller-textsecondary hover:text-seller-textprimary transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleSubmitWithdraw}
                disabled={submitting}
                className="px-4 py-2 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60"
              >
                {submitting ? "Mengajukan..." : "Ajukan Penarikan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Sukses Pengajuan */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-seller-surfacewhite w-full max-w-sm rounded-3xl border border-seller-hairline overflow-hidden p-8 text-center space-y-4 animate-fade-in shadow-xl">
            <div className="w-16 h-16 bg-seller-primary-light text-seller-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-seller-textprimary">
                Pengajuan Terkirim
              </h3>
              <p className="text-sm text-seller-textsecondary mt-2 leading-relaxed">
                Permintaan penarikan Anda sedang menunggu persetujuan admin.
                Proses ini biasanya memakan waktu hingga 1x24 jam.
              </p>
            </div>
            <button
              onClick={() => setIsSuccessModalOpen(false)}
              className="w-full mt-6 py-3 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-xl text-sm font-bold transition-colors"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}