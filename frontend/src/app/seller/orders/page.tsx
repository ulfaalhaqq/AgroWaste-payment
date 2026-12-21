"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronDown, CreditCard, ListFilter } from "lucide-react";
import { apiFetch, getProductImageUrl } from "@/lib/api";

const ORDERS_PER_PAGE = 10;

interface OrderItem {
  quantity_kg: string | number;
  price_per_kg: string | number;
  product?: { id: string; name: string; image_url?: string | null };
}

interface Order {
  id: string;
  order_number?: string;
  total_price: string | number;
  subtotal_produk?: string | number;
  ongkir?: string | number;
  status: string;
  metode_pengiriman?: string;
  metode_pembayaran?: string;
  alamat_pengiriman?: string;
  rejection_reason?: string | null;
  created_at: string;
  items?: OrderItem[];
  product?: { id: string; name: string; image_url?: string | null };
  payment?: { status: string; proof?: { image_path: string } };
}

const TAB_MAP: Record<string, string[]> = {
  Semua: [],
  Menunggu: ["menunggu_pembayaran", "menunggu_konfirmasi"],
  Dikonfirmasi: ["dikonfirmasi"],
  Dikirim: ["dikirim", "dalam_pengiriman"],
  Selesai: ["selesai"],
  Ditolak: ["ditolak"],
  Dibatalkan: ["dibatalkan"],
};

const STATUS_FILTER_OPTIONS = [
  { value: "Semua", label: "Semua Status" },
  { value: "Menunggu", label: "Menunggu" },
  { value: "Dikonfirmasi", label: "Dikonfirmasi" },
  { value: "Dikirim", label: "Dikirim" },
  { value: "Selesai", label: "Selesai" },
  { value: "Ditolak", label: "Ditolak" },
  { value: "Dibatalkan", label: "Dibatalkan" },
];

const PAYMENT_FILTER_OPTIONS = [
  { value: "", label: "Semua Pembayaran" },
  { value: "manual", label: "Transfer Manual" },
  { value: "midtrans", label: "QRIS (Midtrans)" },
  { value: "wallet", label: "Dompet Internal" },
  { value: "cod", label: "COD (Bayar di Tempat)" },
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

function canSellerProcessOrder(order: Order): boolean {
  if (order.status === "menunggu_konfirmasi") return true;
  if (order.status === "menunggu_pembayaran") {
    const isCod = order.metode_pembayaran === "cod";
    const hasManualProof =
      order.metode_pembayaran === "manual" && Boolean(order.payment?.proof);
    return isCod || hasManualProof;
  }
  return false;
}

function statusBadge(status: string): {
  label: string;
  secondLine?: string;
  cls: string;
} {
  switch (status) {
    case "menunggu_pembayaran":
      return {
        label: "Menunggu",
        secondLine: "Pembayaran",
        cls: "bg-orange-100 text-orange-700",
      };
    case "menunggu_konfirmasi":
      return {
        label: "Menunggu",
        secondLine: "Konfirmasi",
        cls: "bg-amber-100 text-amber-800",
      };
    case "dikonfirmasi":
      return {
        label: "Dikonfirmasi",
        cls: "bg-sky-100 text-sky-700",
      };
    case "dikirim":
    case "dalam_pengiriman":
      return {
        label: "Dikirim",
        cls: "bg-purple-100 text-purple-700",
      };
    case "selesai":
      return {
        label: "Selesai",
        cls: "bg-emerald-100 text-emerald-700",
      };
    case "ditolak":
      return {
        label: "Ditolak",
        cls: "bg-red-100 text-red-700",
      };
    case "dibatalkan":
      return {
        label: "Dibatalkan",
        cls: "bg-stone-200 text-stone-700",
      };
    default:
      return {
        label: status,
        cls: "bg-[#EAE6E1] text-seller-textsecondary",
      };
  }
}

function paymentMethodLabel(metode?: string) {
  switch (metode) {
    case "cod":
      return "COD (Bayar di Tempat)";
    case "midtrans":
      return "QRIS (Midtrans)";
    case "manual":
      return "Transfer Manual";
    case "wallet":
      return "Dompet Internal";
    default:
      return metode ?? "—";
  }
}

function getOngkirPaymentInfo(order: Order) {
  const isCod = order.metode_pembayaran === "cod";

  let proof: {
    isOngkirPaid?: boolean;
    fotoPickup?: string;
    fotoDelivery?: string;
  } | null = null;
  try {
    const saved = localStorage.getItem("agrowaste_shipment_proofs");
    if (saved) {
      const parsed = JSON.parse(saved);
      proof = parsed[order.id] || null;
    }
  } catch {
    proof = null;
  }

  const isOngkirPaid = isCod ? (proof?.isOngkirPaid ?? false) : true;

  const label = isOngkirPaid
    ? isCod
      ? "LUNAS (DITERIMA KURIR)"
      : "LUNAS (DIBAYAR SAAT CHECKOUT)"
    : "BELUM DIBAYAR (COD)";

  return {
    isCod,
    isOngkirPaid,
    label,
    fotoPickup: proof?.fotoPickup,
    fotoDelivery: proof?.fotoDelivery,
  };
}

function OrdersContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Semua");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [confirmingOrder, setConfirmingOrder] = useState<Order | null>(null);
  const [rejectingOrder, setRejectingOrder] = useState<Order | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  // ---- Pencarian, Filter Pembayaran, Pengurutan & Paginasi ----
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchOrders = () => {
    setLoading(true);
    apiFetch("/orders")
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((json) => {
        setOrders(json.data as Order[]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const visible = useMemo(() => {
    const allowedStatuses = TAB_MAP[activeTab] ?? [];
    let result =
      allowedStatuses.length > 0
        ? orders.filter((o) => allowedStatuses.includes(o.status))
        : orders;

    if (paymentFilter) {
      result = result.filter((o) => o.metode_pembayaran === paymentFilter);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter((o) => {
        const orderNo = (o.order_number ?? o.id.slice(0, 8)).toLowerCase();
        const matchesProduct =
          (o.product?.name ?? "").toLowerCase().includes(q) ||
          (o.items?.some((item) =>
            (item.product?.name ?? "").toLowerCase().includes(q),
          ) ??
            false);
        return orderNo.includes(q) || matchesProduct;
      });
    }

    result = [...result].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortOrder === "asc" ? diff : -diff;
    });

    return result;
  }, [orders, activeTab, paymentFilter, search, sortOrder]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, paymentFilter, search, sortOrder, orders.length]);

  const totalPages = Math.max(1, Math.ceil(visible.length / ORDERS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * ORDERS_PER_PAGE;
    return visible.slice(start, start + ORDERS_PER_PAGE);
  }, [visible, safePage]);

  const handleProcess = async (
    order: Order,
    status: "dikonfirmasi" | "ditolak",
    reason?: string,
  ) => {
    setProcessingId(order.id);
    setActionError(null);
    try {
      const body: Record<string, string> = { status };
      if (status === "ditolak" && reason) body.rejection_reason = reason;
      const res = await apiFetch(`/orders/${order.id}/process`, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setActionError(json.message ?? "Gagal memproses pesanan.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? { ...o, status, rejection_reason: reason ?? null }
            : o,
        ),
      );
      setConfirmingOrder(null);
      setRejectingOrder(null);
      setRejectionReason("");
    } catch {
      setActionError("Tidak dapat terhubung ke server.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleUpdateStatus = async (order: Order, status: "dikirim") => {
    setProcessingId(order.id);
    setActionError(null);
    try {
      const body = { status };
      const res = await apiFetch(`/orders/${order.id}/status`, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setActionError(json.message ?? "Gagal memperbarui status pesanan.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status } : o)),
      );
    } catch {
      setActionError("Tidak dapat terhubung ke server.");
    } finally {
      setProcessingId(null);
    }
  };

  // Modal Terima & Tolak reusable di List maupun Detail
  const renderModals = () => (
    <>
      {confirmingOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-seller-surfacewhite w-full max-w-sm rounded-2xl border border-seller-hairline overflow-hidden animate-fade-in shadow-xl">
            <div className="p-4 border-b border-seller-hairline flex justify-between items-center">
              <h3 className="font-bold text-seller-textprimary">
                Terima Pesanan
              </h3>
              <button
                onClick={() => setConfirmingOrder(null)}
                className="text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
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
            <div className="p-5 space-y-4">
              <p className="text-sm text-seller-textsecondary leading-relaxed">
                Apakah Anda yakin ingin menerima dan memproses pesanan{" "}
                <span className="font-bold text-seller-textprimary">
                  #
                  {confirmingOrder.order_number ??
                    confirmingOrder.id.slice(0, 8).toUpperCase()}
                </span>
                ?
              </p>
              <div className="p-3.5 bg-seller-warmbg border border-seller-hairline rounded-xl space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-seller-textsecondary">Pembayaran</span>
                  <span className="font-bold text-seller-textprimary">
                    {paymentMethodLabel(confirmingOrder.metode_pembayaran)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-seller-textsecondary">
                    Pendapatan Produk
                  </span>
                  <span className="font-bold text-seller-semgreen font-tabular">
                    {formatRupiah(
                      confirmingOrder.subtotal_produk !== undefined &&
                        confirmingOrder.ongkir !== undefined
                        ? Number(confirmingOrder.subtotal_produk)
                        : Number(confirmingOrder.total_price),
                    )}
                  </span>
                </div>
              </div>

              {confirmingOrder.metode_pembayaran === "manual" &&
                confirmingOrder.payment?.proof && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block uppercase">
                      Bukti Transfer Manual
                    </span>
                    <a
                      href={getProductImageUrl(
                        confirmingOrder.payment.proof.image_path,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl overflow-hidden border border-seller-hairline hover:opacity-90 transition-opacity"
                    >
                      <img
                        src={getProductImageUrl(
                          confirmingOrder.payment.proof.image_path,
                        )}
                        alt="Bukti Pembayaran"
                        className="w-full h-32 object-cover"
                      />
                    </a>
                    <p className="text-[10px] text-seller-textsecondary text-center">
                      Klik gambar untuk mengecek ukuran penuh
                    </p>
                  </div>
                )}

              {actionError && (
                <p className="text-xs text-red-600 font-semibold">
                  {actionError}
                </p>
              )}
            </div>
            <div className="p-4 border-t border-seller-hairline flex justify-end gap-3 bg-[#F9F8F6]">
              <button
                onClick={() => setConfirmingOrder(null)}
                className="px-4 py-2 text-xs font-bold text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleProcess(confirmingOrder, "dikonfirmasi")}
                disabled={processingId === confirmingOrder.id}
                className="px-4 py-2 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {processingId === confirmingOrder.id
                  ? "Memproses..."
                  : "Konfirmasi Terima"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectingOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-seller-surfacewhite w-full max-w-sm rounded-2xl border border-seller-hairline overflow-hidden animate-fade-in shadow-xl">
            <div className="p-4 border-b border-seller-hairline flex justify-between items-center">
              <h3 className="font-bold text-seller-textprimary">
                Tolak Pesanan
              </h3>
              <button
                onClick={() => setRejectingOrder(null)}
                className="text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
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
            <div className="p-5 space-y-4">
              <p className="text-sm text-seller-textsecondary">
                Masukkan alasan penolakan untuk pesanan{" "}
                <span className="font-bold text-seller-textprimary">
                  #
                  {rejectingOrder.order_number ??
                    rejectingOrder.id.slice(0, 8).toUpperCase()}
                </span>
                .
              </p>
              <textarea
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Mis: Stok habis, produk tidak tersedia saat ini."
                className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary resize-none"
              />
              {actionError && (
                <p className="text-xs text-red-600 font-semibold">
                  {actionError}
                </p>
              )}
            </div>
            <div className="p-4 border-t border-seller-hairline flex justify-end gap-3 bg-[#F9F8F6]">
              <button
                onClick={() => setRejectingOrder(null)}
                className="px-4 py-2 text-xs font-bold text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() =>
                  handleProcess(rejectingOrder, "ditolak", rejectionReason)
                }
                disabled={
                  processingId === rejectingOrder.id || !rejectionReason.trim()
                }
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {processingId === rejectingOrder.id
                  ? "Memproses..."
                  : "Konfirmasi Tolak"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // detail view
  if (orderId) {
    const order = orders.find((o) => o.id === orderId);

    return (
      <>
        <div className="space-y-6 animate-fade-in pb-10">
          <div className="flex items-center text-xs font-bold text-seller-textsecondary mb-2">
            <Link href="/seller/orders" className="hover:text-seller-primary">
              Pesanan
            </Link>
            <span className="mx-2">&rsaquo;</span>
            <span className="text-seller-textprimary">
              {order?.order_number ?? orderId.slice(0, 8).toUpperCase()}
            </span>
          </div>

          {loading && (
            <div className="p-12 text-center text-seller-textsecondary text-sm animate-pulse">
              Memuat detail pesanan...
            </div>
          )}

          {!loading && !order && (
            <div className="p-12 text-center">
              <p className="text-seller-textsecondary mb-4">
                Pesanan tidak ditemukan.
              </p>
              <Link
                href="/seller/orders"
                className="text-seller-primary font-bold text-sm hover:underline"
              >
                ← Kembali ke Daftar
              </Link>
            </div>
          )}

          {!loading &&
            order &&
            (() => {
              const { label, secondLine, cls } = statusBadge(order.status);
              const fullStatusLabel = secondLine
                ? `${label} ${secondLine}`
                : label;
              const items = order.items ?? [];
              const canProcess = canSellerProcessOrder(order);

              const hasBreakdown =
                order.subtotal_produk !== undefined &&
                order.ongkir !== undefined;
              const subtotalProduk = hasBreakdown
                ? Number(order.subtotal_produk)
                : Number(order.total_price);
              const ongkir = hasBreakdown ? Number(order.ongkir) : 0;

              return (
                <>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                    <h2 className="text-3xl font-bold tracking-tight text-seller-textprimary">
                      Detail Pesanan
                    </h2>
                    {order.status === "menunggu_pembayaran" && !canProcess && (
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 border border-orange-200 text-orange-700 rounded-xl text-xs font-bold">
                        Menunggu pembayaran dari pembeli sebelum dapat dikonfirmasi
                      </div>
                    )}
                    {canProcess && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setConfirmingOrder(order);
                            setActionError(null);
                          }}
                          disabled={processingId === order.id}
                          className="px-4 py-2 bg-seller-primary text-white rounded-xl text-sm font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          {processingId === order.id
                            ? "Memproses..."
                            : "Terima Pesanan"}
                        </button>
                        <button
                          onClick={() => {
                            setRejectingOrder(order);
                            setRejectionReason("");
                            setActionError(null);
                          }}
                          disabled={processingId === order.id}
                          className="px-4 py-2 border-2 border-red-400 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                    {order.status === "dikonfirmasi" &&
                      order.metode_pengiriman === "logistik" && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleUpdateStatus(order, "dikirim")}
                            disabled={processingId === order.id}
                            className="px-4 py-2 bg-seller-primary text-white rounded-xl text-sm font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                          >
                            {processingId === order.id
                              ? "Memproses..."
                              : "Kirim Barang"}
                          </button>
                        </div>
                      )}
                  </div>

                  {actionError && (
                    <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
                      {actionError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                      {/* Ringkasan Status */}
                      <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl">
                        <div className="flex justify-between items-start mb-6 pb-6 border-b border-seller-hairline">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-seller-primary-light text-seller-primary flex items-center justify-center">
                              <svg
                                className="w-6 h-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-0.5">
                                ID PESANAN
                              </span>
                              <h3 className="text-lg font-bold text-seller-textprimary">
                                #
                                {order.order_number ??
                                  order.id.slice(0, 8).toUpperCase()}
                              </h3>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-0.5">
                              TANGGAL PESANAN
                            </span>
                            <h3 className="text-sm font-bold text-seller-textprimary">
                              {formatDate(order.created_at)}
                            </h3>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-2">
                              STATUS
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                            >
                              {fullStatusLabel}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-2">
                              METODE PENGIRIMAN
                            </span>
                            <span className="text-sm font-bold text-seller-textprimary capitalize">
                              {order.metode_pengiriman ?? "—"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-2">
                              PENDAPATAN PRODUK
                            </span>
                            <span className="text-lg font-bold text-seller-semgreen font-tabular">
                              {formatRupiah(subtotalProduk)}
                            </span>
                          </div>
                          {order.status === "ditolak" &&
                            order.rejection_reason && (
                              <div className="col-span-3 mt-2 p-3.5 bg-red-50 border border-red-200 rounded-xl">
                                <span className="text-[10px] font-bold text-red-700 tracking-wider block mb-1">
                                  ALASAN PENOLAKAN
                                </span>
                                <p className="text-xs text-red-800 font-medium leading-relaxed">
                                  {order.rejection_reason}
                                </p>
                              </div>
                            )}
                        </div>
                      </div>

                      {/* Rincian Produk */}
                      <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-seller-hairline">
                          <h3 className="text-lg font-bold text-seller-textprimary">
                            Rincian Produk
                          </h3>
                        </div>
                        <div className="divide-y divide-seller-hairline">
                          {items.length > 0 ? (
                            items.map((item, i) => (
                              <div
                                key={i}
                                className="p-6 flex gap-6 items-center"
                              >
                                <div className="w-16 h-16 rounded-xl bg-[#EAE6E1] shrink-0 flex items-center justify-center text-seller-textsecondary text-[10px] font-bold relative overflow-hidden border border-seller-hairline">
                                  {item.product?.image_url ? (
                                    <img
                                      src={getProductImageUrl(
                                        item.product.image_url,
                                      )}
                                      alt={item.product.name ?? "Produk"}
                                      className="absolute inset-0 w-full h-full object-cover"
                                      onError={(e) => {
                                        (
                                          e.currentTarget as HTMLImageElement
                                        ).style.display = "none";
                                      }}
                                    />
                                  ) : (
                                    <span>IMG</span>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-base font-bold text-seller-textprimary">
                                    {item.product?.name ?? "Produk"}
                                  </h4>
                                  <div className="flex gap-8 mt-2">
                                    <div>
                                      <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block">
                                        HARGA/KG
                                      </span>
                                      <span className="text-sm font-bold text-seller-textprimary font-tabular">
                                        {formatRupiah(item.price_per_kg)}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block">
                                        JUMLAH
                                      </span>
                                      <span className="text-sm font-bold text-seller-textprimary font-tabular">
                                        {Number(
                                          item.quantity_kg,
                                        ).toLocaleString("id-ID")}{" "}
                                        kg
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-1">
                                    SUBTOTAL
                                  </span>
                                  <span className="text-base font-bold text-seller-semgreen font-tabular">
                                    {formatRupiah(
                                      Number(item.price_per_kg) *
                                        Number(item.quantity_kg),
                                    )}
                                  </span>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-6 text-xs text-seller-textsecondary">
                              Detail produk tidak tersedia.
                            </div>
                          )}
                        </div>

                        {/* Breakdown Subtotal + Ongkir + Total */}
                        <div className="p-6 bg-[#F9F8F6] border-t border-seller-hairline space-y-2">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-seller-textsecondary">
                              Subtotal Produk
                            </span>
                            <span className="font-semibold text-seller-textprimary font-tabular">
                              {formatRupiah(subtotalProduk)}
                            </span>
                          </div>
                          {order.metode_pengiriman === "logistik" && (
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-seller-textsecondary">
                                Ongkos Kirim
                              </span>
                              <span className="font-semibold text-seller-textprimary font-tabular">
                                {formatRupiah(ongkir)}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between items-center pt-2 border-t border-seller-hairline/60">
                            <span className="font-bold text-seller-textprimary">
                              Total Pesanan
                            </span>
                            <span className="text-xl font-bold text-seller-textprimary font-tabular">
                              {formatRupiah(order.total_price)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Laporan Logistik & Bukti Foto Kurir */}
                      {order.metode_pengiriman === "logistik" &&
                        (() => {
                          const {
                            isCod,
                            isOngkirPaid,
                            label: ongkirLabel,
                            fotoPickup,
                            fotoDelivery,
                          } = getOngkirPaymentInfo(order);

                          return (
                            <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl space-y-4">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-seller-hairline pb-4 gap-2">
                                <div>
                                  <h3 className="text-lg font-bold text-seller-textprimary">
                                    Laporan Logistik & Bukti Foto Kurir
                                  </h3>
                                  <p className="text-xs text-seller-textsecondary">
                                    {isCod
                                      ? "Bukti serah terima barang dan status pembayaran ongkir dari mitra kurir."
                                      : "Bukti serah terima barang dari mitra kurir. Ongkir sudah dibayar di muka saat checkout."}
                                  </p>
                                </div>
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                                    isOngkirPaid
                                      ? "bg-green-100 text-green-700 border border-green-200"
                                      : "bg-amber-100 text-amber-800 border border-amber-200"
                                  }`}
                                >
                                  Ongkir: {ongkirLabel}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                <div className="p-4 bg-seller-warmbg/50 border border-seller-hairline rounded-xl space-y-2">
                                  <span className="text-xs font-bold text-seller-textprimary block">
                                    Foto Bukti Pengambilan (Peternak)
                                  </span>
                                  {fotoPickup ? (
                                    <a
                                      href={fotoPickup}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block rounded-xl overflow-hidden h-40 border border-seller-hairline hover:opacity-90 transition-opacity"
                                    >
                                      <img
                                        src={fotoPickup}
                                        alt="Foto Pengambilan"
                                        className="w-full h-full object-cover"
                                      />
                                    </a>
                                  ) : (
                                    <div className="h-40 border border-dashed border-seller-hairline rounded-xl flex items-center justify-center text-xs text-seller-textsecondary bg-white">
                                      Belum ada bukti foto pengambilan
                                    </div>
                                  )}
                                </div>

                                <div className="p-4 bg-seller-warmbg/50 border border-seller-hairline rounded-xl space-y-2">
                                  <span className="text-xs font-bold text-seller-textprimary block">
                                    Foto Bukti Penyerahan (Diterima Pembeli)
                                  </span>
                                  {fotoDelivery ? (
                                    <a
                                      href={fotoDelivery}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block rounded-xl overflow-hidden h-40 border border-seller-hairline hover:opacity-90 transition-opacity"
                                    >
                                      <img
                                        src={fotoDelivery}
                                        alt="Foto Penyerahan"
                                        className="w-full h-full object-cover"
                                      />
                                    </a>
                                  ) : (
                                    <div className="h-40 border border-dashed border-seller-hairline rounded-xl flex items-center justify-center text-xs text-seller-textsecondary bg-white">
                                      Belum ada bukti foto penyerahan
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                    </div>

                    {/* Sidebar detail */}
                    <div className="space-y-6">
                      <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl">
                        <h3 className="font-bold text-seller-textprimary mb-4">
                          Informasi Pengiriman
                        </h3>
                        <div className="space-y-4 text-sm">
                          <div>
                            <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-1">
                              METODE
                            </span>
                            <p className="font-bold text-seller-textprimary capitalize">
                              {order.metode_pengiriman ?? "—"}
                            </p>
                          </div>
                          {order.alamat_pengiriman && (
                            <div>
                              <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-1">
                                ALAMAT PENGIRIMAN
                              </span>
                              <p className="text-seller-textprimary leading-relaxed">
                                {order.alamat_pengiriman}
                              </p>
                            </div>
                          )}
                          <div>
                            <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-1">
                              METODE PEMBAYARAN
                            </span>
                            <p className="font-bold text-seller-textprimary">
                              {paymentMethodLabel(order.metode_pembayaran)}
                            </p>
                          </div>

                          {order.metode_pembayaran === "manual" &&
                            order.payment?.proof && (
                              <div className="pt-4 border-t border-seller-hairline">
                                <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-2">
                                  BUKTI PEMBAYARAN
                                </span>
                                <a
                                  href={getProductImageUrl(
                                    order.payment.proof.image_path,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block rounded-xl overflow-hidden border border-seller-hairline hover:opacity-90 transition-opacity"
                                >
                                  <img
                                    src={getProductImageUrl(
                                      order.payment.proof.image_path,
                                    )}
                                    alt="Bukti Pembayaran"
                                    className="w-full h-32 object-cover"
                                    onError={(e) => {
                                      (
                                        e.currentTarget as HTMLImageElement
                                      ).style.display = "none";
                                    }}
                                  />
                                </a>
                                <p className="text-[10px] text-seller-textsecondary mt-1 text-center">
                                  Klik gambar untuk memperbesar
                                </p>
                              </div>
                            )}

                          {order.metode_pembayaran === "midtrans" && (
                            <div className="pt-4 border-t border-seller-hairline">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] font-bold text-emerald-700">
                                <svg
                                  className="w-3.5 h-3.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                                Dibayar otomatis via QRIS
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
        </div>

        {renderModals()}
      </>
    );
  }

  // list view
  return (
    <>
      <div className="space-y-6 animate-fade-in pb-10">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-seller-textprimary mb-6">
          Daftar Pesanan
        </h2>

        {actionError && (
          <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
            {actionError}
            <button
              onClick={() => setActionError(null)}
              className="ml-2 underline"
            >
              Tutup
            </button>
          </div>
        )}

        <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
          {/* Toolbar: Kiri (Search, Status, Pembayaran) | Kanan (Pesanan Masuk, Terbaru/Terlama) */}
          <div className="p-4 sm:p-6 border-b border-seller-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Ujung Kiri: Search, Filter Status & Filter Pembayaran */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-wrap">
              {/* Pencarian */}
              <div className="relative w-full sm:w-52">
                <svg
                  className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-seller-textsecondary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nomor atau produk..."
                  className="w-full pl-8 pr-3 py-1.5 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs focus:outline-none focus:ring-1 focus:ring-seller-primary"
                />
              </div>

              {/* Filter Status Pesanan (Dropdown) */}
              <div className="relative w-full sm:w-44">
                <ListFilter className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={activeTab}
                  onChange={(e) => setActiveTab(e.target.value)}
                  aria-label="Filter Status Pesanan"
                  className="w-full appearance-none pl-8 pr-7 py-1.5 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs font-semibold text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
                >
                  {STATUS_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>

              {/* Filter Metode Pembayaran (Dropdown) */}
              <div className="relative w-full sm:w-44">
                <CreditCard className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  aria-label="Filter Metode Pembayaran"
                  className="w-full appearance-none pl-8 pr-7 py-1.5 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs font-semibold text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
                >
                  {PAYMENT_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Ujung Kanan: Badge Pesanan Masuk & Tombol Terbaru/Terlama */}
            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-seller-primary-light text-seller-semgreen border border-seller-semgreen/25 text-xs font-bold font-tabular">
                <span className="w-1.5 h-1.5 rounded-full bg-seller-semgreen" />
                {visible.length} Pesanan Masuk
              </span>

              <button
                type="button"
                onClick={() =>
                  setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
                }
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#F4F1EA] border border-seller-hairline rounded-xl text-xs font-bold text-seller-textprimary transition-colors cursor-pointer"
                title="Urutkan berdasarkan tanggal pesanan"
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
            <div className="px-6 py-10 text-center text-seller-textsecondary text-xs animate-pulse bg-white">
              Memuat pesanan...
            </div>
          )}
          {!loading && visible.length === 0 && (
            <div className="px-6 py-10 text-center text-seller-textsecondary text-xs bg-white">
              {search || paymentFilter || activeTab !== "Semua"
                ? "Tidak ada pesanan yang cocok dengan filter."
                : "Tidak ada pesanan."}
            </div>
          )}

          {/* Tampilan Mobile: Card List (< md) */}
          {!loading && paginatedOrders.length > 0 && (
            <div className="md:hidden divide-y divide-seller-hairline bg-white">
              {paginatedOrders.map((order, index) => {
                const rowNumber = (safePage - 1) * ORDERS_PER_PAGE + index + 1;
                const { label, secondLine, cls } = statusBadge(order.status);
                const fullStatusLabel = secondLine
                  ? `${label} ${secondLine}`
                  : label;
                const orderNo =
                  order.order_number ?? order.id.slice(0, 8).toUpperCase();
                const productName =
                  order.items?.[0]?.product?.name ??
                  order.product?.name ??
                  "Pesanan AgroWaste";
                const extraItemCount = Math.max(
                  0,
                  (order.items?.length ?? 1) - 1,
                );
                const canProcess = canSellerProcessOrder(order);
                const isAwaitingPayment =
                  order.status === "menunggu_pembayaran" && !canProcess;
                const hasBreakdown =
                  order.subtotal_produk !== undefined &&
                  order.ongkir !== undefined;
                const pendapatanProduk = hasBreakdown
                  ? Number(order.subtotal_produk)
                  : Number(order.total_price);

                return (
                  <div key={order.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-seller-semgreen font-tabular">
                          #{rowNumber} · #{orderNo}
                        </span>
                        <div className="text-[11px] text-seller-textsecondary">
                          {formatDate(order.created_at)}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shrink-0 ${cls}`}
                      >
                        {fullStatusLabel}
                      </span>
                    </div>

                    <div>
                      <div className="font-semibold text-seller-textprimary text-sm leading-snug break-words">
                        {productName}
                      </div>
                      {extraItemCount > 0 && (
                        <div className="mt-1">
                          <Link
                            href={`/seller/orders?id=${order.id}`}
                            title={`Lihat semua ${extraItemCount + 1} produk dalam pesanan ini`}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold font-tabular bg-red-100 text-red-700 border border-red-200 hover:bg-red-200/70 transition-colors"
                          >
                            +{extraItemCount} produk lainnya
                          </Link>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs bg-[#F9F8F6] rounded-xl px-3 py-2 border border-seller-hairline/70">
                      <span className="text-seller-textsecondary">
                        {paymentMethodLabel(order.metode_pembayaran)}
                      </span>
                      <span className="font-bold text-seller-textprimary font-tabular">
                        {formatRupiah(pendapatanProduk)}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link
                          href={`/seller/orders?id=${order.id}`}
                          className="inline-block px-3 py-1.5 border border-seller-primary text-seller-primary rounded-lg text-xs font-bold hover:bg-seller-primary hover:text-white transition-colors"
                        >
                          Detail
                        </Link>
                        {canProcess && (
                          <>
                            <button
                              onClick={() => {
                                setConfirmingOrder(order);
                                setActionError(null);
                              }}
                              disabled={processingId === order.id}
                              className="px-3 py-1.5 bg-seller-primary text-white rounded-lg text-xs font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                            >
                              Terima
                            </button>
                            <button
                              onClick={() => {
                                setRejectingOrder(order);
                                setRejectionReason("");
                                setActionError(null);
                              }}
                              disabled={processingId === order.id}
                              className="px-3 py-1.5 border border-red-400 text-red-600 rounded-lg text-xs font-bold hover:bg-red-50 transition-colors disabled:opacity-60 cursor-pointer"
                            >
                              Tolak
                            </button>
                          </>
                        )}
                        {order.status === "dikonfirmasi" &&
                          order.metode_pengiriman === "logistik" && (
                            <button
                              onClick={() =>
                                handleUpdateStatus(order, "dikirim")
                              }
                              disabled={processingId === order.id}
                              className="px-3 py-1.5 bg-seller-primary text-white rounded-lg text-xs font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                            >
                              Kirim
                            </button>
                          )}
                      </div>
                      {isAwaitingPayment && (
                        <span className="inline-flex items-center px-2.5 py-1 bg-orange-50 border border-orange-200 text-orange-700 rounded-lg text-[11px] font-bold">
                          Menunggu Pembayaran Pembeli
                        </span>
                      )}
                      {order.status === "dikonfirmasi" &&
                        order.metode_pengiriman !== "logistik" && (
                          <span className="inline-flex items-center px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-[11px] font-bold">
                            Ambil Sendiri (Pickup)
                          </span>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tampilan Desktop: Tabel Proporsional Tanpa Geser (>= md) */}
          {!loading && paginatedOrders.length > 0 && (
            <div className="hidden md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F9F8F6] text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider border-b border-seller-hairline">
                  <tr>
                    <th className="pl-4 pr-2 py-3.5 w-11 text-center">No</th>
                    <th className="px-3 py-3.5 w-[180px] max-w-[180px]">
                      Detail Pesanan
                    </th>
                    <th className="px-3 py-3.5 text-center whitespace-nowrap">
                      Pendapatan Produk
                    </th>
                    <th className="px-3 py-3.5 text-center">Pembayaran</th>
                    <th className="px-3 py-3.5 text-center">Status</th>
                    <th className="pl-3 pr-4 py-3.5 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-seller-hairline bg-white">
                  {paginatedOrders.map((order, index) => {
                    const rowNumber =
                      (safePage - 1) * ORDERS_PER_PAGE + index + 1;
                    const { label, secondLine, cls } = statusBadge(
                      order.status,
                    );
                    const orderNo =
                      order.order_number ?? order.id.slice(0, 8).toUpperCase();
                    const productName =
                      order.items?.[0]?.product?.name ??
                      order.product?.name ??
                      "Pesanan AgroWaste";
                    const extraItemCount = Math.max(
                      0,
                      (order.items?.length ?? 1) - 1,
                    );
                    const canProcess = canSellerProcessOrder(order);
                    const isAwaitingPayment =
                      order.status === "menunggu_pembayaran" && !canProcess;
                    const hasBreakdown =
                      order.subtotal_produk !== undefined &&
                      order.ongkir !== undefined;
                    const pendapatanProduk = hasBreakdown
                      ? Number(order.subtotal_produk)
                      : Number(order.total_price);

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-seller-warmbg/30 transition-colors align-middle"
                      >
                        <td className="pl-4 pr-2 py-4 text-xs font-bold text-seller-textsecondary font-tabular text-center whitespace-nowrap">
                          {rowNumber}
                        </td>
                        <td className="px-3 py-4 w-[180px] max-w-[180px]">
                          <div className="font-bold text-seller-semgreen text-xs mb-0.5 whitespace-nowrap">
                            #{orderNo}
                          </div>
                          <div className="text-[11px] text-seller-textsecondary mb-1 whitespace-nowrap">
                            {formatDate(order.created_at)}
                          </div>
                          <div className="font-semibold text-seller-textprimary text-sm leading-snug break-words whitespace-normal">
                            {productName}
                          </div>
                          {extraItemCount > 0 && (
                            <div className="mt-1">
                              <Link
                                href={`/seller/orders?id=${order.id}`}
                                title={`Lihat semua ${extraItemCount + 1} produk dalam pesanan ini`}
                                className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold font-tabular bg-red-100 text-red-700 border border-red-200 hover:bg-red-200/70 transition-colors"
                              >
                                +{extraItemCount} produk lainnya
                              </Link>
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-4 font-bold text-seller-textprimary font-tabular text-center whitespace-nowrap">
                          {formatRupiah(pendapatanProduk)}
                        </td>
                        <td className="px-3 py-4 text-center">
                          <span className="text-xs font-semibold text-seller-textsecondary">
                            {paymentMethodLabel(order.metode_pembayaran)}
                          </span>
                        </td>
                        <td className="px-3 py-4 text-center">
                          <span
                            className={`inline-flex flex-col items-center justify-center px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase leading-tight ${cls}`}
                          >
                            <span>{label}</span>
                            {secondLine && <span>{secondLine}</span>}
                          </span>
                        </td>
                        <td className="pl-3 pr-4 py-4">
                          <div className="grid grid-cols-2 gap-1.5 w-fit">
                            <Link
                              href={`/seller/orders?id=${order.id}`}
                              className="inline-flex items-center justify-center px-2.5 py-1.5 border border-seller-primary text-seller-primary rounded-lg text-xs font-bold hover:bg-seller-primary hover:text-white transition-colors whitespace-nowrap"
                            >
                              Detail
                            </Link>
                            {canProcess && (
                              <>
                                <button
                                  onClick={() => {
                                    setConfirmingOrder(order);
                                    setActionError(null);
                                  }}
                                  disabled={processingId === order.id}
                                  className="inline-flex items-center justify-center px-2.5 py-1.5 bg-seller-primary text-white rounded-lg text-xs font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                                >
                                  Terima
                                </button>
                                <button
                                  onClick={() => {
                                    setRejectingOrder(order);
                                    setRejectionReason("");
                                    setActionError(null);
                                  }}
                                  disabled={processingId === order.id}
                                  className="inline-flex items-center justify-center px-2.5 py-1.5 border border-red-400 text-red-600 rounded-lg text-xs font-bold hover:bg-red-50 transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                                >
                                  Tolak
                                </button>
                              </>
                            )}
                            {isAwaitingPayment && (
                              <span className="col-span-2 inline-flex items-center justify-center px-2.5 py-1 bg-orange-50 border border-orange-200 text-orange-700 rounded-lg text-[10px] font-bold leading-tight text-center">
                                Belum Dibayar
                              </span>
                            )}
                            {order.status === "dikonfirmasi" &&
                              (order.metode_pengiriman === "logistik" ? (
                                <button
                                  onClick={() =>
                                    handleUpdateStatus(order, "dikirim")
                                  }
                                  disabled={processingId === order.id}
                                  className="inline-flex items-center justify-center px-2.5 py-1.5 bg-seller-primary text-white rounded-lg text-xs font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                                >
                                  Kirim
                                </button>
                              ) : (
                                <span className="col-span-2 inline-flex items-center justify-center px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-[10px] font-bold leading-tight text-center">
                                  Ambil Sendiri
                                </span>
                              ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="p-4 border-t border-seller-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-seller-textsecondary bg-[#F9F8F6]">
            <span className="font-tabular">
              {visible.length === 0
                ? `Menampilkan 0 dari ${orders.length} pesanan`
                : `Menampilkan ${(safePage - 1) * ORDERS_PER_PAGE + 1}–${Math.min(
                    safePage * ORDERS_PER_PAGE,
                    visible.length,
                  )} dari ${visible.length} pesanan (total ${orders.length})`}
            </span>

            {!loading && visible.length > ORDERS_PER_PAGE && (
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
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
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage >= totalPages}
                  className="px-3 py-1.5 rounded-lg bg-seller-surfacewhite border border-seller-hairline font-bold text-seller-textprimary hover:bg-seller-warmbg transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  Berikutnya
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {renderModals()}
    </>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center animate-pulse text-seller-textsecondary">
          Memuat data pesanan...
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}