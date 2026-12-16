"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  FileCheck2,
  ImagePlus,
  RefreshCw,
  Search,
  Trash2,
  Wallet,
  X,
  XCircle,
  ZoomIn,
} from "lucide-react";
import { apiFetch, getProductImageUrl } from "@/lib/api";
import { getToken } from "@/lib/auth";

type WithdrawalStatus = "pending" | "diproses" | "selesai" | "ditolak";
type Tab = "Semua" | "Menunggu" | "Selesai" | "Ditolak";
type Action = "approve" | "reject";

interface AdminWithdrawal {
  id: string;
  amount: string | number;
  fee: string | number;
  net_amount: string | number;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  status: WithdrawalStatus;
  admin_note: string | null;
  transfer_proof_url?: string | null;
  proof_image_url?: string | null;
  bukti_transfer_url?: string | null;
  created_at: string;
  processed_at?: string | null;
  user?: {
    name?: string;
    email?: string;
    role?: string;
  } | null;
}

const ITEMS_PER_PAGE = 5;
const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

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

function waitingTime(d: string) {
  const hours = Math.max(
    0,
    Math.floor((Date.now() - new Date(d).getTime()) / 3600000),
  );
  if (hours < 1) return "kurang dari 1 jam";
  if (hours < 24) return `${hours} jam`;
  return `${Math.floor(hours / 24)} hari`;
}

function statusInfo(status: WithdrawalStatus) {
  switch (status) {
    case "pending":
      return { label: "MENUNGGU", cls: "bg-amber-100 text-amber-700" };
    case "diproses":
      return { label: "DIPROSES", cls: "bg-blue-100 text-blue-700" };
    case "selesai":
      return { label: "SELESAI", cls: "bg-green-100 text-green-700" };
    case "ditolak":
      return { label: "DITOLAK", cls: "bg-red-100 text-red-700" };
    default:
      return { label: String(status), cls: "bg-gray-100 text-gray-600" };
  }
}

function roleLabel(role?: string) {
  switch (role) {
    case "peternak":
      return "Peternak";
    case "logistik":
      return "Kurir";
    case "pembeli":
      return "Pembeli";
    case "admin":
      return "Admin";
    default:
      return role ?? "Pengguna";
  }
}

function resolveProofImage(w: AdminWithdrawal): string | null {
  const raw =
    w.transfer_proof_url ??
    w.proof_image_url ??
    w.bukti_transfer_url ??
    null;
  if (!raw) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) {
    return raw;
  }
  return getProductImageUrl(raw);
}

const isWaiting = (w: AdminWithdrawal) =>
  w.status === "pending" || w.status === "diproses";

export default function AdminWithdrawalsPage() {
  const [items, setItems] = useState<AdminWithdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [tab, setTab] = useState<Tab>("Menunggu");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [target, setTarget] = useState<AdminWithdrawal | null>(null);
  const [action, setAction] = useState<Action>("approve");
  const [note, setNote] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await apiFetch("/admin/withdrawals");
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !Array.isArray(json.data)) {
        setLoadError(json?.message ?? "Gagal memuat daftar penarikan.");
        return;
      }
      setItems(json.data as AdminWithdrawal[]);
      setLoadError(null);
    } catch {
      setLoadError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    setCurrentPage(1);
  }, [tab, search]);

  useEffect(() => {
    return () => {
      if (proofPreview) {
        URL.revokeObjectURL(proofPreview);
      }
    };
  }, [proofPreview]);

  const waitingList = items.filter(isWaiting);
  const doneList = items.filter((w) => w.status === "selesai");
  const rejectedList = items.filter((w) => w.status === "ditolak");
  const feeList = items.filter((w) => w.status !== "ditolak");

  const sum = (list: AdminWithdrawal[], key: "amount" | "fee" | "net_amount") =>
    list.reduce((acc, w) => acc + Number(w[key] || 0), 0);

  const waitingNet = sum(waitingList, "net_amount");
  const doneNet = sum(doneList, "net_amount");
  const rejectedAmount = sum(rejectedList, "amount");
  const totalFee = sum(feeList, "fee");

  const oldestWaiting = [...waitingList].sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  )[0];

  const query = search.trim().toLowerCase();
  const visible = items
    .filter((w) => {
      if (tab === "Menunggu" && !isWaiting(w)) return false;
      if (tab === "Selesai" && w.status !== "selesai") return false;
      if (tab === "Ditolak" && w.status !== "ditolak") return false;
      if (!query) return true;
      return [
        w.user?.name,
        w.user?.email,
        w.bank_name,
        w.bank_account_number,
        w.bank_account_name,
        w.admin_note,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(query));
    })
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

  const totalPages = Math.ceil(visible.length / ITEMS_PER_PAGE);
  const paginatedVisible = visible.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const tabs: { label: Tab; count: number }[] = [
    { label: "Semua", count: items.length },
    { label: "Menunggu", count: waitingList.length },
    { label: "Selesai", count: doneList.length },
    { label: "Ditolak", count: rejectedList.length },
  ];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1500);
    } catch {
      /* ignore copy error */
    }
  };

  const clearProofFile = () => {
    if (proofPreview) {
      URL.revokeObjectURL(proofPreview);
    }
    setProofFile(null);
    setProofPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setModalError("Format foto harus JPG, PNG, atau WEBP.");
      clearProofFile();
      return;
    }

    if (file.size > MAX_PROOF_SIZE_BYTES) {
      setModalError("Ukuran foto bukti transfer maksimal 5 MB.");
      clearProofFile();
      return;
    }

    setModalError(null);
    if (proofPreview) {
      URL.revokeObjectURL(proofPreview);
    }
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  const openModal = (w: AdminWithdrawal, act: Action) => {
    setTarget(w);
    setAction(act);
    setNote("");
    clearProofFile();
    setModalError(null);
  };

  const closeModal = () => {
    if (processing) return;
    clearProofFile();
    setTarget(null);
  };

  const submitProcess = async () => {
    if (!target) return;
    const trimmed = note.trim();

    if (action === "approve" && !proofFile) {
      setModalError("Wajib mengunggah foto bukti transfer terlebih dahulu.");
      return;
    }
    if (action === "reject" && trimmed.length < 3) {
      setModalError("Isi alasan penolakan (minimal 3 karakter).");
      return;
    }
    if (trimmed.length > 255) {
      setModalError("Catatan maksimal 255 karakter.");
      return;
    }

    setProcessing(true);
    setModalError(null);
    try {
      let res: Response;

      if (action === "approve" && proofFile) {
        const formData = new FormData();
        formData.append("status", "selesai");
        if (trimmed) {
          formData.append("admin_note", trimmed);
        }
        formData.append("transfer_proof", proofFile);

        const apiBase =
          process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
        const token = getToken();

        res = await fetch(`${apiBase}/admin/withdrawals/${target.id}/process`, {
          method: "PUT",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
      } else {
        res = await apiFetch(`/admin/withdrawals/${target.id}/process`, {
          method: "PUT",
          body: JSON.stringify({
            status: "ditolak",
            admin_note: trimmed || null,
          }),
        });
      }

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        setModalError(json?.message ?? "Gagal memproses penarikan.");
        return;
      }

      setNotice({
        type: "success",
        text:
          action === "approve"
            ? `Penarikan ${target.user?.name ?? ""} ditandai selesai dengan bukti transfer.`
            : `Penarikan ${target.user?.name ?? ""} ditolak dan saldo dikembalikan.`,
      });
      clearProofFile();
      setTarget(null);
      fetchAll();
    } catch {
      setModalError("Tidak dapat terhubung ke server.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <div className="space-y-6 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 mb-1">
              Penarikan Saldo
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Setujui atau tolak permintaan penarikan dari peternak, kurir, dan
              pembeli.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchAll}
            disabled={refreshing}
            className="self-start sm:self-auto px-4 py-2 bg-white hover:bg-gray-50 border border-black/10 text-gray-800 font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-colors disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-admin-primary ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            Perbarui Data
          </button>
        </div>

        {notice && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs font-semibold flex justify-between gap-3 ${
              notice.type === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)}>
              ✕
            </button>
          </div>
        )}

        {loadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {loadError}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-black/10 rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Menunggu
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900">
                {loading ? "..." : waitingList.length}
              </div>
              <div className="text-xs text-gray-500 mt-1 font-tabular">
                {formatRupiah(waitingNet)} harus ditransfer
              </div>
            </div>
          </div>

          <div className="bg-white border border-black/10 rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Selesai
              </span>
              <div className="w-8 h-8 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900">
                {loading ? "..." : doneList.length}
              </div>
              <div className="text-xs text-gray-500 mt-1 font-tabular">
                {formatRupiah(doneNet)} sudah ditransfer
              </div>
            </div>
          </div>

          <div className="bg-white border border-black/10 rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Ditolak
              </span>
              <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
                <XCircle className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900">
                {loading ? "..." : rejectedList.length}
              </div>
              <div className="text-xs text-gray-500 mt-1 font-tabular">
                {formatRupiah(rejectedAmount)} dikembalikan
              </div>
            </div>
          </div>

          <div className="bg-white border border-black/10 rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Biaya Penarikan
              </span>
              <div className="w-8 h-8 rounded-xl bg-admin-primary-light text-admin-primary flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900 font-tabular">
                {loading ? "..." : formatRupiah(totalFee)}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Dari penarikan tidak ditolak
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-60">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, bank, rekening..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-black/10 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-admin-primary"
                />
              </div>

              <div className="flex border-b border-black/10 overflow-x-auto sm:flex-1 justify-start sm:justify-end">
                {tabs.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setTab(t.label)}
                    className={`px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 flex items-center gap-2 transition-colors ${
                      tab === t.label
                        ? "border-admin-primary text-admin-primary"
                        : "border-transparent text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {t.label}
                    <span
                      className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                        tab === t.label
                          ? "bg-admin-primary text-white"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {t.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {loading && (
              <div className="bg-white border border-black/10 rounded-2xl p-10 text-center text-xs text-gray-500 animate-pulse">
                Memuat daftar penarikan...
              </div>
            )}

            {!loading && visible.length === 0 && (
              <div className="bg-white border border-dashed border-black/15 rounded-2xl px-6 py-14 text-center">
                <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-gray-900">
                  {search.trim()
                    ? "Tidak ada hasil untuk pencarian ini"
                    : tab === "Menunggu"
                      ? "Tidak ada penarikan yang menunggu"
                      : "Belum ada data penarikan"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {search.trim()
                    ? "Coba kata kunci lain atau ganti tab."
                    : "Permintaan baru dari pengguna akan muncul di sini."}
                </p>
              </div>
            )}

            {!loading &&
              paginatedVisible.map((w, index) => {
                const isExpanded = expandedId === w.id;
                const { label, cls } = statusInfo(w.status);
                const name = w.user?.name ?? "Pengguna";
                const itemNumber =
                  (currentPage - 1) * ITEMS_PER_PAGE + index + 1;
                const proofImgUrl = resolveProofImage(w);

                return (
                  <div
                    key={w.id}
                    className="bg-white border border-black/10 rounded-2xl overflow-hidden transition-all shadow-sm hover:border-black/20"
                  >
                    <div
                      onClick={() => setExpandedId(isExpanded ? null : w.id)}
                      className="px-5 py-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-gray-50/50 transition-colors select-none"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-extrabold text-gray-900 w-5 text-center shrink-0">
                          {itemNumber}.
                        </span>
                        <div className="w-10 h-10 shrink-0 rounded-full bg-admin-primary-light text-admin-primary font-bold flex items-center justify-center">
                          {name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-gray-900 truncate">
                            {name}
                          </div>
                          <div className="text-[11px] text-gray-500 truncate">
                            {roleLabel(w.user?.role)}
                            {w.user?.email ? ` · ${w.user.email}` : ""}
                            {" · "}
                            {formatDate(w.created_at)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                        >
                          {label}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-black/5 bg-gray-50/30">
                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="rounded-xl bg-white border border-black/5 px-4 py-3 space-y-1.5 text-xs">
                            <div className="flex justify-between">
                              <span className="text-gray-500">Diajukan</span>
                              <span className="font-semibold text-gray-900 font-tabular">
                                {formatRupiah(w.amount)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">Biaya admin</span>
                              <span className="font-semibold text-gray-900 font-tabular">
                                {Number(w.fee) > 0
                                  ? `- ${formatRupiah(w.fee)}`
                                  : "Gratis"}
                              </span>
                            </div>
                            <div className="flex justify-between items-baseline pt-1.5 border-t border-black/10">
                              <span className="font-bold text-gray-700">
                                {w.status === "selesai"
                                  ? "Nominal ditransfer"
                                  : "Harus ditransfer"}
                              </span>
                              <span className="text-base font-bold text-admin-primary font-tabular">
                                {formatRupiah(w.net_amount)}
                              </span>
                            </div>
                          </div>

                          <div className="rounded-xl bg-white border border-black/5 px-4 py-3 text-xs">
                            <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                              Rekening Tujuan
                            </span>
                            <div className="font-bold text-gray-900">
                              {w.bank_name}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="font-mono text-sm text-gray-900">
                                {w.bank_account_number}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopy(
                                    `${w.id}-no`,
                                    w.bank_account_number,
                                  );
                                }}
                                className="p-1 rounded-md text-gray-500 hover:bg-gray-200 transition-colors"
                                title="Salin nomor rekening"
                              >
                                {copiedKey === `${w.id}-no` ? (
                                  <Check className="w-3.5 h-3.5 text-green-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                            <div className="text-gray-500 mt-0.5">
                              a.n. {w.bank_account_name}
                            </div>
                          </div>
                        </div>

                        {/* Bukti Transfer Foto & Detail dari Admin (saat status selesai) */}
                        {w.status === "selesai" && (
                          <div className="px-5 pb-4">
                            <div className="rounded-xl bg-green-50/70 border border-green-200/80 p-4 text-xs space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 font-bold text-green-800">
                                  <FileCheck2 className="w-4 h-4 text-green-700 shrink-0" />
                                  <span>Bukti Transfer Admin</span>
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-100 text-green-800">
                                  Terkonfirmasi
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 border-t border-green-200/70">
                                {/* Preview Foto Bukti Transfer */}
                                <div className="sm:col-span-5">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-green-800 block mb-1.5">
                                    Foto Bukti Transfer
                                  </span>
                                  {proofImgUrl ? (
                                    <div className="group relative rounded-lg overflow-hidden border border-green-300 bg-white">
                                      <img
                                        src={proofImgUrl}
                                        alt={`Bukti transfer ${name}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setLightboxUrl(proofImgUrl);
                                        }}
                                        className="w-full h-36 object-cover cursor-zoom-in transition-transform group-hover:scale-[1.02]"
                                      />
                                      <div className="flex items-center justify-between px-2.5 py-1.5 bg-white border-t border-green-200/70 text-[11px]">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setLightboxUrl(proofImgUrl);
                                          }}
                                          className="inline-flex items-center gap-1 font-bold text-green-800 hover:text-green-950"
                                        >
                                          <ZoomIn className="w-3.5 h-3.5" />
                                          Perbesar
                                        </button>
                                        <a
                                          href={proofImgUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          onClick={(e) => e.stopPropagation()}
                                          className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-gray-900"
                                        >
                                          Buka Tab
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="h-32 rounded-lg border border-dashed border-green-300 bg-white/70 flex items-center justify-center text-center px-3 text-[11px] text-green-800/70">
                                      Foto bukti transfer tidak tersedia
                                    </div>
                                  )}
                                </div>

                                {/* Detail Transfer Admin */}
                                <div className="sm:col-span-7 space-y-2 text-[11px]">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <span className="text-green-700/80 block">
                                        Nominal Ditransfer
                                      </span>
                                      <span className="font-bold text-gray-900 font-tabular">
                                        {formatRupiah(w.net_amount)}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-green-700/80 block">
                                        Waktu Konfirmasi
                                      </span>
                                      <span className="font-semibold text-gray-900">
                                        {w.processed_at
                                          ? formatDate(w.processed_at)
                                          : "-"}
                                      </span>
                                    </div>
                                  </div>

                                  <div>
                                    <span className="text-green-700/80 block">
                                      Rekening Penerima
                                    </span>
                                    <span className="font-semibold text-gray-900">
                                      {w.bank_name} · {w.bank_account_number}{" "}
                                      (a.n. {w.bank_account_name})
                                    </span>
                                  </div>

                                  <div>
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-green-800">
                                        Catatan Admin
                                      </span>
                                      {w.admin_note && (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleCopy(
                                              `${w.id}-proof`,
                                              w.admin_note!,
                                            );
                                          }}
                                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-green-800 hover:text-green-950"
                                        >
                                          {copiedKey === `${w.id}-proof` ? (
                                            <>
                                              <Check className="w-3 h-3" />
                                              Tersalin
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="w-3 h-3" />
                                              Salin
                                            </>
                                          )}
                                        </button>
                                      )}
                                    </div>
                                    <p className="text-xs font-medium text-gray-900 bg-white/80 border border-green-200/60 rounded-lg px-3 py-2 leading-relaxed">
                                      {w.admin_note?.trim()
                                        ? w.admin_note
                                        : "Transfer telah dikonfirmasi selesai oleh Admin AgroWaste."}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="px-5 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-[11px] text-gray-500 space-y-0.5">
                            <div>Diajukan {formatDate(w.created_at)}</div>
                            {isWaiting(w) && (
                              <div className="font-bold text-amber-700">
                                Menunggu {waitingTime(w.created_at)}
                              </div>
                            )}
                            {!isWaiting(w) && w.processed_at && (
                              <div>Diproses {formatDate(w.processed_at)}</div>
                            )}
                            {w.status !== "selesai" && w.admin_note && (
                              <div className="text-gray-700">
                                {w.status === "ditolak"
                                  ? `Alasan penolakan: ${w.admin_note}`
                                  : `Catatan: ${w.admin_note}`}
                              </div>
                            )}
                          </div>

                          {w.status === "pending" && (
                            <div className="flex gap-2 sm:shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openModal(w, "reject");
                                }}
                                className="flex-1 sm:flex-none px-4 py-2 border border-red-200 text-red-700 hover:bg-red-50 rounded-xl text-xs font-bold transition-colors"
                              >
                                Tolak
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openModal(w, "approve");
                                }}
                                className="flex-1 sm:flex-none px-4 py-2 bg-admin-primary hover:opacity-90 text-white rounded-xl text-xs font-bold transition-opacity"
                              >
                                Setujui
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-between bg-white border border-black/10 rounded-2xl px-5 py-3">
                <div className="text-xs text-gray-500">
                  Halaman{" "}
                  <span className="font-bold text-gray-900">{currentPage}</span>{" "}
                  dari{" "}
                  <span className="font-bold text-gray-900">{totalPages}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 border border-black/10 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(p + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 border border-black/10 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
            <div className="bg-admin-primary rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl pointer-events-none" />
              <span className="text-[10px] font-bold text-white/70 uppercase tracking-wider block mb-2">
                Antrean Transfer
              </span>
              <div className="text-3xl font-bold font-tabular">
                {loading ? "..." : formatRupiah(waitingNet)}
              </div>
              <div className="text-xs text-white/80 mt-1">
                untuk {waitingList.length} pemohon
              </div>
              <div className="mt-4 pt-4 border-t border-white/20 text-xs text-white/90">
                {oldestWaiting
                  ? `Terlama menunggu ${waitingTime(oldestWaiting.created_at)}`
                  : "Tidak ada antrean saat ini."}
              </div>
            </div>

            <div className="bg-white border border-black/10 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-black/10">
                <h3 className="text-base font-bold text-gray-900">
                  Panduan Proses
                </h3>
              </div>
              <div className="p-5 space-y-4">
                {[
                  {
                    title: "Cek rekening tujuan",
                    desc: "Salin nomor rekening dan pastikan nama pemilik sesuai.",
                  },
                  {
                    title: "Transfer manual",
                    desc: "Transfer sebesar nominal “Harus ditransfer” (sudah dipotong biaya admin) lewat bank Anda.",
                  },
                  {
                    title: "Upload bukti & tandai selesai",
                    desc: "Unggah foto bukti transfer (struk/mutasi) pada modal Setujui agar tersimpan di riwayat penarikan.",
                  },
                  {
                    title: "Atau tolak",
                    desc: "Isi alasan penolakan. Saldo dikembalikan penuh ke pengguna dan biaya admin dibatalkan.",
                  },
                ].map((s, i) => (
                  <div key={s.title} className="flex gap-3">
                    <div className="w-6 h-6 shrink-0 rounded-full bg-admin-primary-light text-admin-primary text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900">
                        {s.title}
                      </div>
                      <div className="text-xs text-gray-500 leading-relaxed">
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

      {/* Modal Setujui / Tolak */}
      {target && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-black/10 overflow-hidden flex flex-col max-h-[92vh] shadow-xl">
            <div className="p-4 border-b border-black/10 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">
                {action === "approve" ? "Setujui Penarikan" : "Tolak Penarikan"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                disabled={processing}
                className="text-gray-500 hover:text-gray-900"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <div className="rounded-xl bg-gray-50 border border-black/5 px-4 py-3 text-xs space-y-1.5">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Pemohon</span>
                  <span className="font-bold text-gray-900 text-right">
                    {target.user?.name ?? "Pengguna"}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">
                    {action === "approve"
                      ? "Transfer sebesar"
                      : "Dikembalikan ke saldo"}
                  </span>
                  <span className="font-bold text-gray-900 font-tabular">
                    {formatRupiah(
                      action === "approve" ? target.net_amount : target.amount,
                    )}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Rekening</span>
                  <span className="font-bold text-gray-900 text-right">
                    {target.bank_name} {target.bank_account_number}
                    <br />
                    <span className="font-normal">
                      a.n. {target.bank_account_name}
                    </span>
                  </span>
                </div>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">
                {action === "approve"
                  ? "Pastikan Anda sudah mentransfer dana ke rekening di atas dan unggah foto bukti transfer sebagai verifikasi."
                  : "Saldo akan dikembalikan penuh ke pengguna dan biaya admin dibatalkan. Alasan penolakan akan terlihat oleh pengguna."}
              </p>

              {modalError && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
                  {modalError}
                </div>
              )}

              {/* Wajib Upload Foto Bukti Transfer saat Setujui */}
              {action === "approve" && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Foto bukti transfer <span className="text-red-600">*</span>
                  </label>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {!proofPreview ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={processing}
                      className="w-full rounded-xl border-2 border-dashed border-black/15 hover:border-admin-primary bg-gray-50/70 hover:bg-admin-primary-light/20 px-4 py-6 flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-full bg-white border border-black/10 text-admin-primary flex items-center justify-center shadow-xs">
                        <ImagePlus className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-gray-800">
                        Klik untuk pilih foto bukti transfer
                      </span>
                      <span className="text-[11px] text-gray-500">
                        JPG, PNG, atau WEBP (maks. 5 MB)
                      </span>
                    </button>
                  ) : (
                    <div className="rounded-xl border border-black/10 overflow-hidden bg-gray-50">
                      <img
                        src={proofPreview}
                        alt="Preview bukti transfer"
                        className="w-full max-h-48 object-contain bg-black/5"
                      />
                      <div className="px-3 py-2 bg-white border-t border-black/10 flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-gray-700 font-medium">
                          {proofFile?.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={processing}
                            className="text-xs font-bold text-admin-primary hover:underline"
                          >
                            Ganti
                          </button>
                          <button
                            type="button"
                            onClick={clearProofFile}
                            disabled={processing}
                            className="p-1 text-red-600 hover:bg-red-50 rounded-md"
                            title="Hapus foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  {action === "approve"
                    ? "Catatan tambahan (opsional)"
                    : "Alasan penolakan *"}
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  maxLength={255}
                  placeholder={
                    action === "approve"
                      ? "Contoh: Ditransfer via BCA pukul 14.30 WIB"
                      : "Contoh: Nama pemilik rekening tidak sesuai"
                  }
                  className="w-full px-3 py-2 bg-white border border-black/10 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-admin-primary resize-none"
                />
                <div className="text-[10px] text-gray-400 text-right mt-0.5">
                  {note.length}/255
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-black/10 flex justify-end gap-3 bg-gray-50">
              <button
                type="button"
                onClick={closeModal}
                disabled={processing}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={submitProcess}
                disabled={processing || (action === "approve" && !proofFile)}
                className={`px-4 py-2 text-white rounded-lg text-xs font-bold transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed ${
                  action === "approve" ? "bg-admin-primary" : "bg-red-600"
                }`}
              >
                {processing
                  ? "Memproses..."
                  : action === "approve"
                    ? "Ya, Sudah Ditransfer"
                    : "Tolak Penarikan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Perbesar Foto Bukti Transfer */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-black/10 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-900">
                Foto Bukti Transfer Admin
              </span>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-gray-950 flex items-center justify-center">
              <img
                src={lightboxUrl}
                alt="Bukti Transfer Admin"
                className="max-h-[75vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}