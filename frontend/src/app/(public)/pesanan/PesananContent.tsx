"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  CheckCircle2,
  SlidersHorizontal,
  Leaf,
  Receipt,
  Truck,
  Clock,
  XCircle,
  Star,
  ShieldCheck,
  X,
} from "lucide-react";
import { apiFetch, getProductImageUrl } from "@/lib/api";
import { getToken, logout } from "@/lib/auth";
import { ReviewItem } from "@/types/order";

interface OrderProduct {
  id: string;
  name: string;
  price: string;
  unit: string;
  image_url?: string | null;
}

interface OrderItem {
  id?: string;
  product_id?: string;
  quantity_kg: string | number;
  price_per_kg?: string | number;
  subtotal?: string | number;
  product: OrderProduct;
}

interface Order {
  id: string;
  order_number?: string;
  total_price: string | number;
  quantity_kg?: string | number;
  status: string;
  metode_pengiriman?: string;
  created_at: string;
  product?: OrderProduct;
  items?: OrderItem[];
  reviews?: ReviewItem[];
  shipment?: { status: string } | null;
}

const STATUS_FILTERS = [
  { label: "Semua Status", value: "" },
  { label: "Menunggu Pembayaran", value: "menunggu_pembayaran" },
  { label: "Sedang Diproses", value: "dikonfirmasi" },
  { label: "Sedang Dikirim", value: "dikirim" },
  { label: "Selesai", value: "selesai" },
  { label: "Dibatalkan", value: "dibatalkan" },
  { label: "Ditolak", value: "ditolak" },
];

function formatRupiah(n: string | number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n));
}

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateStr));
}

interface StatusMeta {
  label: string;
  Icon: React.ElementType;
  color: string;
  bg: string;
}

function statusMeta(status: string): StatusMeta {
  switch (status) {
    case "menunggu_pembayaran":
      return {
        label: "Menunggu Pembayaran",
        Icon: Clock,
        color: "text-amber-600",
        bg: "bg-amber-100",
      };
    case "dikonfirmasi":
      return {
        label: "Dikonfirmasi",
        Icon: CheckCircle2,
        color: "text-blue-600",
        bg: "bg-blue-100",
      };
    case "dikirim":
      return {
        label: "Sedang Dikirim",
        Icon: Truck,
        color: "text-amber-600",
        bg: "bg-amber-100",
      };
    case "selesai":
      return {
        label: "Selesai",
        Icon: CheckCircle2,
        color: "text-[#009A44]",
        bg: "bg-[#009A44]/10",
      };
    case "ditolak":
      return {
        label: "Ditolak",
        Icon: XCircle,
        color: "text-red-600",
        bg: "bg-red-100",
      };
    case "dibatalkan":
      return {
        label: "Dibatalkan",
        Icon: XCircle,
        color: "text-red-600",
        bg: "bg-red-100",
      };
    default:
      return {
        label: "Menunggu",
        Icon: Clock,
        color: "text-amber-600",
        bg: "bg-amber-100",
      };
  }
}

export default function PesananContent() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [timeFilter, setTimeFilter] = useState("semua");
  const [confirmLoadingId, setConfirmLoadingId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [orderToConfirm, setOrderToConfirm] = useState<Order | null>(null);

  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelLoadingId, setCancelLoadingId] = useState<string | null>(null);

  const handleCancelOrder = async () => {
    if (!orderToCancel) return;
    const targetId = orderToCancel.id;
    setOrderToCancel(null);
    setCancelLoadingId(targetId);
    try {
      const res = await apiFetch(`/orders/${targetId}/cancel`, {
        method: "PUT",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        alert(json.message ?? "Gagal membatalkan pesanan.");
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === targetId ? { ...o, status: "dibatalkan" } : o,
          ),
        );
      }
    } catch {
      alert("Tidak dapat terhubung ke server.");
    } finally {
      setCancelLoadingId(null);
    }
  };

  const handleOpenConfirmModal = (order: Order) => {
    setOrderToConfirm(order);
  };

  const handleConfirmReceipt = async () => {
    if (!orderToConfirm) return;
    const orderId = orderToConfirm.id;
    setOrderToConfirm(null);
    setConfirmLoadingId(orderId);
    try {
      const res = await apiFetch(`/orders/${orderId}/complete`, {
        method: "PUT",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        alert(json.message ?? "Gagal mengonfirmasi penerimaan barang.");
      } else {
        alert("Pesanan berhasil diselesaikan.");
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: "selesai" } : o)),
        );
      }
    } catch {
      alert("Tidak dapat terhubung ke server.");
    } finally {
      setConfirmLoadingId(null);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      router.push("/login?callbackUrl=/pesanan");
      return;
    }
    apiFetch("/orders")
      .then((res) => {
        if (res.status === 401) {
          logout();
          router.push("/login?callbackUrl=/pesanan");
          return null;
        }
        if (!res.ok) throw new Error("Gagal memuat riwayat pesanan.");
        return res.json();
      })
      .then((json) => {
        if (!json) return;
        setOrders(Array.isArray(json.data) ? json.data : []);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  }, [router]);

  const visibleOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter && order.status !== statusFilter) return false;

      const q = searchInput.trim().toLowerCase();
      if (q) {
        const idText = (order.order_number ?? order.id).toLowerCase();
        const productNames = [
          order.product?.name ?? "",
          ...(order.items?.map((i) => i.product?.name ?? "") ?? []),
        ]
          .join(" ")
          .toLowerCase();
        if (!idText.includes(q) && !productNames.includes(q)) return false;
      }

      if (timeFilter !== "semua") {
        const orderDate = new Date(order.created_at).getTime();
        const now = new Date().getTime();
        const diffMs = now - orderDate;
        if (timeFilter === "30days") {
          const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
          if (diffMs > thirtyDaysMs || diffMs < 0) return false;
        } else if (timeFilter === "3months") {
          const threeMonthsMs = 90 * 24 * 60 * 60 * 1000;
          if (diffMs > threeMonthsMs || diffMs < 0) return false;
        } else if (timeFilter === "year") {
          const orderYear = new Date(order.created_at).getFullYear();
          const currentYear = new Date().getFullYear();
          if (orderYear !== currentYear) return false;
        }
      }

      return true;
    });
  }, [orders, searchInput, statusFilter, timeFilter]);

  return (
    <div className="flex-1 animate-fade-in pb-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="lg:hidden mt-5 flex justify-between items-center gap-4">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="flex-1 py-3 bg-white border border-[#E8E0D5] rounded-full text-xs sm:text-sm font-bold text-land-ink hover:border-land-accent transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {showFilters ? "Sembunyikan Filter" : "Tampilkan Filter"}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8 mt-5 lg:mt-8">
          <div
            className={`w-full lg:w-1/4 shrink-0 ${showFilters ? "block" : "hidden lg:block"} flex flex-col gap-4 lg:gap-6`}
          >
            <div className="bg-white border border-[#E8E0D5] rounded-2xl lg:rounded-[32px] p-4 sm:p-5 lg:p-7 shadow-[0_8px_24px_rgba(44,57,48,0.04)] sticky top-24">
              <div className="hidden lg:flex items-center gap-3 mb-6 pb-5 border-b border-[#E8E0D5]">
                <SlidersHorizontal className="w-5 h-5 text-land-ink" />
                <h2 className="font-land-heading font-bold text-xl text-land-ink">
                  Filter
                </h2>
              </div>

              <div className="mb-5 lg:mb-7">
                <h3 className="font-bold text-xs lg:text-sm text-land-ink mb-3 lg:mb-4 uppercase tracking-wider">
                  Status
                </h3>
                <div className="space-y-2.5 lg:space-y-3.5">
                  {STATUS_FILTERS.map((sf) => (
                    <label
                      key={sf.value}
                      className="flex items-center gap-2.5 lg:gap-3 cursor-pointer group"
                    >
                      <input
                        type="radio"
                        name="status"
                        checked={statusFilter === sf.value}
                        onChange={() => setStatusFilter(sf.value)}
                        className="w-4 h-4 lg:w-5 lg:h-5 border-[#E8E0D5] text-[#009A44] focus:ring-[#009A44] transition-colors cursor-pointer"
                      />
                      <span
                        className={`text-sm lg:text-base font-medium transition-colors group-hover:text-land-ink ${
                          statusFilter === sf.value
                            ? "text-[#009A44] font-semibold"
                            : "text-land-muted"
                        }`}
                      >
                        {sf.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-5 lg:mb-7">
                <h3 className="font-bold text-xs lg:text-sm text-land-ink mb-3 lg:mb-4 uppercase tracking-wider">
                  Waktu Beli
                </h3>
                <div className="space-y-2.5 lg:space-y-3.5">
                  {(
                    [
                      { label: "Semua Waktu", value: "semua" },
                      { label: "30 Hari Terakhir", value: "30days" },
                      { label: "3 Bulan Terakhir", value: "3months" },
                      { label: "Tahun Ini", value: "year" },
                    ] as { label: string; value: string }[]
                  ).map((t) => (
                    <label
                      key={t.value}
                      className="flex items-center gap-2.5 lg:gap-3 cursor-pointer group"
                    >
                      <input
                        type="radio"
                        name="time"
                        checked={timeFilter === t.value}
                        onChange={() => setTimeFilter(t.value)}
                        className="w-4 h-4 lg:w-5 lg:h-5 border-[#E8E0D5] text-[#009A44] focus:ring-[#009A44] transition-colors cursor-pointer"
                      />
                      <span
                        className={`text-sm lg:text-base font-medium transition-colors group-hover:text-land-ink ${
                          timeFilter === t.value
                            ? "text-[#009A44] font-semibold"
                            : "text-land-muted"
                        }`}
                      >
                        {t.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setStatusFilter("");
                  setTimeFilter("semua");
                }}
                className="btn-clay-secondary w-full py-3 lg:py-3.5 text-xs sm:text-sm"
              >
                Reset Filter
              </button>
            </div>
          </div>

          <div className="w-full lg:w-3/4 flex-1 flex flex-col gap-5 sm:gap-6">
            <section className="bg-[#1C231F] rounded-2xl sm:rounded-[28px] px-4 sm:px-6 py-7 sm:py-9 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-md">
              <div className="absolute top-0 left-0 w-56 h-56 bg-[#009A44] rounded-full mix-blend-screen filter blur-[90px] opacity-20 pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-56 h-56 bg-[#4ADE80] rounded-full mix-blend-screen filter blur-[90px] opacity-10 pointer-events-none" />

              <h1
                className="text-xl sm:text-2xl md:text-3xl font-land-heading font-bold text-white mb-4 sm:mb-5 relative z-10 text-center"
                style={{ textWrap: "balance" }}
              >
                Pantau <span className="text-[#4ADE80]">Pesanan</span> Anda
              </h1>

              <div className="w-full max-w-xl mx-auto relative z-20 group">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Cari ID Pesanan atau nama produk..."
                  className="w-full h-11 pl-10 pr-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-white/60 text-xs sm:text-sm focus:outline-none focus:bg-white/15 focus:border-[#4ADE80] transition-all shadow-sm"
                />
                <Search className="w-4 h-4 text-white/60 absolute left-3.5 top-1/2 -translate-y-1/2 group-focus-within:text-[#4ADE80] transition-colors pointer-events-none" />

                <button
                  type="button"
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-[#009A44] hover:bg-[#008139] text-white rounded-full font-bold text-xs transition-colors flex items-center justify-center cursor-pointer"
                >
                  Cari
                </button>
              </div>
            </section>

            {loading &&
              [1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-[32px] p-6 animate-pulse h-52"
                />
              ))}

            {!loading && error && (
              <div className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-[32px] p-8 sm:p-12 text-center shadow-sm">
                <p className="text-land-muted font-bold mb-3">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="text-[#009A44] font-bold text-sm hover:underline"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {!loading && !error && orders.length === 0 && (
              <div className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-[32px] p-8 sm:p-12 text-center shadow-sm">
                <Leaf className="w-12 h-12 text-[#E8E0D5] mx-auto mb-4" />
                <p className="font-bold text-land-ink text-lg sm:text-xl mb-2">
                  Belum ada pesanan
                </p>
                <p className="text-land-muted text-sm mb-6">
                  Mulai berbelanja di marketplace untuk melihat pesanan di sini.
                </p>
                <Link
                  href="/marketplace"
                  className="btn-clay-primary px-8 py-3 inline-flex"
                >
                  Jelajahi Marketplace
                </Link>
              </div>
            )}

            {!loading &&
              !error &&
              orders.length > 0 &&
              visibleOrders.length === 0 && (
                <div className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-[32px] p-8 sm:p-12 text-center shadow-sm">
                  <Search className="w-12 h-12 text-[#E8E0D5] mx-auto mb-4" />
                  <p className="font-bold text-land-ink text-lg sm:text-xl mb-2">
                    Tidak ada pesanan yang cocok
                  </p>
                  <p className="text-land-muted text-sm mb-6">
                    Coba ubah kata kunci atau filter status.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setStatusFilter("");
                      setTimeFilter("semua");
                    }}
                    className="btn-clay-secondary px-8 py-3 inline-flex"
                  >
                    Reset Filter
                  </button>
                </div>
              )}

            {!loading &&
              !error &&
              visibleOrders.map((order) => {
                const {
                  label: statusLabel,
                  Icon: StatusIcon,
                  color: statusColor,
                  bg: statusBg,
                } = statusMeta(order.status);

                const orderItems: OrderItem[] =
                  order.items && order.items.length > 0
                    ? order.items
                    : order.product
                      ? [
                          {
                            product_id: order.product.id,
                            quantity_kg: order.quantity_kg ?? 0,
                            price_per_kg: order.product.price,
                            product: order.product,
                          },
                        ]
                      : [];

                const orderId =
                  order.order_number ||
                  (order.id.startsWith("AGW-")
                    ? order.id
                    : `AGW-${order.id.slice(0, 8).toUpperCase()}`);
                const isShipping = order.status === "dikirim";

                const isDeliveredByCourier =
                  order.shipment?.status === "terkirim" ||
                  order.shipment?.status === "selesai";

                const isPickupReady =
                  order.metode_pengiriman === "pickup" &&
                  (order.status === "dikirim" ||
                    order.status === "dikonfirmasi");

                const canConfirmReceipt =
                  order.status !== "selesai" &&
                  (isDeliveredByCourier || isPickupReady);

                const isPendingDelivery =
                  order.status !== "selesai" &&
                  !canConfirmReceipt &&
                  (order.status === "dikirim" ||
                    order.status === "dikonfirmasi" ||
                    order.status === "menunggu_konfirmasi" ||
                    order.shipment?.status === "sedang_berjalan" ||
                    order.shipment?.status === "dalam_perjalanan" ||
                    order.shipment?.status === "dijadwalkan");

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-[32px] p-4 sm:p-6 shadow-[0_8px_24px_rgba(44,57,48,0.04)] flex flex-col gap-4 sm:gap-5 group hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 sm:pb-4 border-b border-[#E8E0D5]/60">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-land-warm flex items-center justify-center shrink-0">
                          <Receipt className="w-4 h-4 sm:w-5 sm:h-5 text-[#009A44]" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-land-muted uppercase tracking-widest block">
                            ID Pesanan
                          </span>
                          <span className="font-mono font-bold text-land-ink text-xs sm:text-sm truncate block">
                            {orderId}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider shrink-0 ${statusBg} ${statusColor}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        {statusLabel}
                      </div>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 sm:gap-6">
                      <div className="flex-1 min-w-0 divide-y divide-[#E8E0D5]/50">
                        {orderItems.length > 0 ? (
                          orderItems.map((item, idx) => {
                            const prod = item.product;
                            const pName = prod?.name ?? "Produk AgroWaste";
                            const pImg = prod?.image_url ?? null;
                            const qty = item.quantity_kg;
                            const unit = prod?.unit ?? "kg";
                            const priceNum = Number(
                              item.price_per_kg ?? prod?.price ?? 0,
                            );
                            const qtyNum = Number(qty ?? 0);
                            const itemSubtotal =
                              item.subtotal !== undefined
                                ? Number(item.subtotal)
                                : priceNum > 0 && qtyNum > 0
                                  ? priceNum * qtyNum
                                  : null;

                            return (
                              <div
                                key={
                                  item.id ??
                                  `${order.id}-${item.product_id ?? idx}`
                                }
                                className="py-3 first:pt-0 last:pb-0 flex items-start sm:items-center justify-between gap-3 sm:gap-4"
                              >
                                <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-[#F0F5F1] shrink-0 border border-[#E8E0D5]/50 overflow-hidden flex items-center justify-center">
                                    {pImg ? (
                                      <img
                                        src={getProductImageUrl(pImg)}
                                        alt={pName}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <Leaf className="w-6 h-6 sm:w-7 sm:h-7 text-[#009A44]/25" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <h3 className="font-land-heading font-bold text-sm sm:text-base md:text-lg text-land-ink leading-snug">
                                      {pName}
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-land-muted mt-0.5 font-medium">
                                      <span>
                                        {qty} {unit}
                                      </span>
                                      {priceNum > 0 && (
                                        <>
                                          <span>•</span>
                                          <span>
                                            {formatRupiah(priceNum)}/{unit}
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {itemSubtotal !== null && itemSubtotal > 0 && (
                                  <div className="text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-bold text-land-ink">
                                      {formatRupiah(itemSubtotal)}
                                    </span>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-xl bg-[#F0F5F1] border border-[#E8E0D5]/50 flex items-center justify-center shrink-0">
                              <Leaf className="w-6 h-6 text-[#009A44]/25" />
                            </div>
                            <div>
                              <h3 className="font-land-heading font-bold text-sm sm:text-base text-land-ink">
                                Pesanan AgroWaste
                              </h3>
                              {order.quantity_kg && (
                                <p className="text-xs sm:text-sm text-land-muted font-medium">
                                  {order.quantity_kg} kg
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {isShipping && (
                          <div className="pt-3">
                            <div
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold shadow-2xs ${
                                isDeliveredByCourier
                                  ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                                  : "bg-amber-50 border border-amber-200 text-amber-700"
                              }`}
                            >
                              <Truck className="w-4 h-4 shrink-0" />
                              <span>
                                {isDeliveredByCourier
                                  ? "Sudah sampai di lokasi pengiriman"
                                  : "Sedang dalam perjalanan"}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="hidden lg:flex flex-col items-end justify-center shrink-0 lg:pl-6 lg:border-l lg:border-[#E8E0D5]/60 min-w-[170px]">
                        <span className="text-[10px] font-bold text-land-muted uppercase tracking-widest mb-1">
                          Total Pesanan ({orderItems.length} produk)
                        </span>
                        <span className="text-xl xl:text-2xl font-bold text-[#009A44]">
                          {formatRupiah(order.total_price)}
                        </span>
                      </div>
                    </div>

                    <div className="lg:hidden flex justify-between items-center bg-land-warm px-4 py-3 rounded-xl">
                      <span className="text-[10px] sm:text-xs font-bold text-land-muted uppercase tracking-wider">
                        Total Pesanan ({orderItems.length} produk)
                      </span>
                      <span className="text-base sm:text-xl font-bold text-[#009A44]">
                        {formatRupiah(order.total_price)}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3.5 sm:pt-4 border-t border-[#E8E0D5]/60">
                      <span className="text-xs font-bold text-land-muted">
                        Dipesan pada:{" "}
                        <span className="text-land-ink">
                          {formatDate(order.created_at)}
                        </span>
                      </span>

                      <div className="flex gap-2 w-full sm:w-auto items-center justify-end flex-wrap">
                        {order.status === "selesai" ? (
                          <>
                            {(!order.reviews || order.reviews.length === 0) && (
                              <Link
                                href={`/marketplace/${order.product?.id || order.items?.[0]?.product_id || order.items?.[0]?.product?.id || ""}`}
                                className="btn-clay-primary bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5 fill-white text-white" />
                                Ulas Produk
                              </Link>
                            )}
                            <Link
                              href="/marketplace"
                              className="btn-clay-primary px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
                            >
                              Beli Lagi
                            </Link>
                          </>
                        ) : (
                          <>
                            {canConfirmReceipt && (
                              <button
                                type="button"
                                onClick={() => handleOpenConfirmModal(order)}
                                disabled={confirmLoadingId === order.id}
                                className="btn-clay-primary bg-[#009A44] hover:bg-[#008139] px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 text-white shadow-md shadow-[#009A44]/20 active:scale-95 transition-all disabled:opacity-60"
                              >
                                {confirmLoadingId === order.id ? (
                                  <>
                                    <svg
                                      className="animate-spin h-3.5 w-3.5 text-white"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                    >
                                      <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                      />
                                      <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                      />
                                    </svg>
                                    Memproses...
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Pesanan Diterima
                                  </>
                                )}
                              </button>
                            )}

                            {isPendingDelivery && (
                              <button
                                type="button"
                                disabled
                                title="Pesanan belum sampai di lokasi Anda."
                                className="px-4 py-2.5 text-xs font-bold rounded-xl bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed flex items-center justify-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-gray-300" />
                                Pesanan Diterima
                              </button>
                            )}

                            {(order.status === "dikirim" ||
                              order.shipment ||
                              order.metode_pengiriman === "logistik") && (
                              <Link
                                href={`/pesanan/${order.id}/lacak`}
                                className="btn-clay-primary bg-[#1C231F] hover:bg-[#2C3930] px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 text-white shadow-sm transition-all active:scale-95"
                              >
                                <MapPin className="w-3.5 h-3.5 text-[#4ADE80]" />
                                Lacak
                              </Link>
                            )}
                            {(order.status === "menunggu_pembayaran" ||
                              order.status === "menunggu_konfirmasi") && (
                              <button
                                type="button"
                                onClick={() => setOrderToCancel(order)}
                                disabled={cancelLoadingId === order.id}
                                className="px-4 py-2.5 text-xs font-bold rounded-xl border border-red-300 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-60 cursor-pointer"
                              >
                                {cancelLoadingId === order.id
                                  ? "Membatalkan..."
                                  : "Batalkan"}
                              </button>
                            )}
                          </>
                        )}

                        <Link
                          href={`/pesanan/${order.id}`}
                          className="btn-clay-secondary px-4 py-2.5 text-xs font-bold flex items-center justify-center"
                        >
                          Detail
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {orderToConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4 pointer-events-auto">
          <div className="bg-white w-full max-w-md rounded-[28px] shadow-2xl overflow-hidden relative p-6 sm:p-7 border border-gray-100">
            <button
              type="button"
              onClick={() => setOrderToConfirm(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-xl bg-[#009A44]/10 text-[#009A44] flex items-center justify-center mb-5">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-[#1C231F] mb-2">
              Konfirmasi Pesanan Diterima
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
              Apakah Anda yakin barang sudah diterima dengan baik dan sesuai?
              Tindakan ini akan menyelesaikan pesanan untuk ID{" "}
              <span className="font-mono font-bold text-[#1C231F]">
                {orderToConfirm.order_number ||
                  (orderToConfirm.id.startsWith("AGW-")
                    ? orderToConfirm.id
                    : `AGW-${orderToConfirm.id.slice(0, 8).toUpperCase()}`)}
              </span>
              .
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOrderToConfirm(null)}
                className="flex-1 py-3 px-4 bg-[#F5F2EB] hover:bg-[#E8E0D5] text-[#1C231F] rounded-xl font-bold text-xs sm:text-sm transition-colors cursor-pointer text-center"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReceipt}
                className="flex-1 py-3 px-4 bg-[#009A44] hover:bg-[#008139] text-white rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer text-center"
              >
                Ya, Sudah Diterima
              </button>
            </div>
          </div>
        </div>
      )}
      {orderToCancel && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4 pointer-events-auto">
          <div className="bg-white w-full max-w-md rounded-[28px] shadow-2xl overflow-hidden relative p-6 sm:p-7 border border-gray-100">
            <button
              type="button"
              onClick={() => setOrderToCancel(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mb-5">
              <XCircle className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold text-[#1C231F] mb-2">
              Batalkan Pesanan
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
              Apakah Anda yakin ingin membatalkan pesanan{" "}
              <span className="font-mono font-bold text-[#1C231F]">
                {orderToCancel.order_number ||
                  (orderToCancel.id.startsWith("AGW-")
                    ? orderToCancel.id
                    : `AGW-${orderToCancel.id.slice(0, 8).toUpperCase()}`)}
              </span>
              ?
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOrderToCancel(null)}
                className="flex-1 py-3 px-4 bg-[#F5F2EB] hover:bg-[#E8E0D5] text-[#1C231F] rounded-xl font-bold text-xs sm:text-sm transition-colors cursor-pointer text-center"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleCancelOrder}
                className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer text-center"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}