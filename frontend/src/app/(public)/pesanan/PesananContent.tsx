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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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

const PAGE_SIZE = 5;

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
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmLoadingId, setConfirmLoadingId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [expandedOrderIds, setExpandedOrderIds] = useState<
    Record<string, boolean>
  >({});

  const [popupTop, setPopupTop] = useState<number | null>(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const [orderToConfirm, setOrderToConfirm] = useState<Order | null>(null);

  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelLoadingId, setCancelLoadingId] = useState<string | null>(null);

  const openPopupAtCurrentView = () => {
    if (typeof window === "undefined") return;
    const centerY = window.scrollY + window.innerHeight * 0.5;
    setPopupTop(Math.max(24, centerY));
    setPopupVisible(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPopupVisible(true);
      });
    });
  };

  const closePopup = () => {
    setPopupVisible(false);
    window.setTimeout(() => {
      setOrderToConfirm(null);
      setOrderToCancel(null);
      setPopupTop(null);
    }, 180);
  };

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrderIds((prev) => ({
      ...prev,
      [orderId]: prev[orderId] === false ? true : false,
    }));
  };

  const handleCancelOrder = async () => {
    if (!orderToCancel) return;
    const targetId = orderToCancel.id;
    closePopup();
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
    setOrderToCancel(null);
    setOrderToConfirm(order);
    openPopupAtCurrentView();
  };

  const handleOpenCancelModal = (order: Order) => {
    setOrderToConfirm(null);
    setOrderToCancel(order);
    openPopupAtCurrentView();
  };

  const handleConfirmReceipt = async () => {
    if (!orderToConfirm) return;
    const orderId = orderToConfirm.id;
    closePopup();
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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchInput, statusFilter, timeFilter]);

  const totalPages = Math.max(1, Math.ceil(visibleOrders.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
    return visibleOrders.slice(startIndex, startIndex + PAGE_SIZE);
  }, [visibleOrders, safeCurrentPage]);

  const pageNumbers = useMemo(() => {
    const maxVisibleButtons = 5;
    if (totalPages <= maxVisibleButtons) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    let start = Math.max(1, safeCurrentPage - 2);
    const end = Math.min(totalPages, start + maxVisibleButtons - 1);
    if (end - start + 1 < maxVisibleButtons) {
      start = Math.max(1, end - maxVisibleButtons + 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [safeCurrentPage, totalPages]);

  const handlePageChange = (page: number) => {
    const clamped = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const actionBtnBase =
    "h-8 px-3 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap leading-none transition-all";

  return (
    <div className="flex-1 animate-fade-in pb-16 relative">
      {(orderToConfirm || orderToCancel) && (
        <div
          onClick={closePopup}
          aria-hidden="true"
          style={{
            opacity: popupVisible ? 1 : 0,
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
          }}
          className="fixed inset-0 z-40 transition-opacity duration-200"
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="lg:hidden mt-4 flex justify-between items-center gap-4">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="flex-1 py-2.5 bg-white border border-[#E8E0D5] rounded-full text-xs sm:text-sm font-bold text-land-ink hover:border-land-accent transition-colors shadow-2xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {showFilters ? "Sembunyikan Filter" : "Tampilkan Filter"}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-5 lg:gap-7 mt-4 lg:mt-7">
          <div
            className={`w-full lg:w-1/4 shrink-0 ${showFilters ? "block" : "hidden lg:block"} flex flex-col gap-4`}
          >
            <div className="bg-white border border-[#E8E0D5] rounded-2xl lg:rounded-[28px] p-4 sm:p-5 lg:p-6 shadow-[0_8px_24px_rgba(44,57,48,0.04)] sticky top-24">
              <div className="hidden lg:flex items-center gap-2.5 mb-5 pb-4 border-b border-[#E8E0D5]">
                <SlidersHorizontal className="w-4 h-4 text-land-ink" />
                <h2 className="font-land-heading font-bold text-lg text-land-ink">
                  Filter
                </h2>
              </div>

              <div className="mb-4 lg:mb-6">
                <h3 className="font-bold text-[11px] lg:text-xs text-land-ink mb-2.5 lg:mb-3 uppercase tracking-wider">
                  Status
                </h3>
                <div className="space-y-2 lg:space-y-2.5">
                  {STATUS_FILTERS.map((sf) => (
                    <label
                      key={sf.value}
                      className="flex items-center gap-2.5 cursor-pointer group"
                    >
                      <input
                        type="radio"
                        name="status"
                        checked={statusFilter === sf.value}
                        onChange={() => setStatusFilter(sf.value)}
                        className="w-4 h-4 border-[#E8E0D5] text-[#009A44] focus:ring-[#009A44] transition-colors cursor-pointer"
                      />
                      <span
                        className={`text-xs sm:text-sm font-medium transition-colors group-hover:text-land-ink ${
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

              <div className="mb-4 lg:mb-6">
                <h3 className="font-bold text-[11px] lg:text-xs text-land-ink mb-2.5 lg:mb-3 uppercase tracking-wider">
                  Waktu Beli
                </h3>
                <div className="space-y-2 lg:space-y-2.5">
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
                      className="flex items-center gap-2.5 cursor-pointer group"
                    >
                      <input
                        type="radio"
                        name="time"
                        checked={timeFilter === t.value}
                        onChange={() => setTimeFilter(t.value)}
                        className="w-4 h-4 border-[#E8E0D5] text-[#009A44] focus:ring-[#009A44] transition-colors cursor-pointer"
                      />
                      <span
                        className={`text-xs sm:text-sm font-medium transition-colors group-hover:text-land-ink ${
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
                className="btn-clay-secondary w-full py-2.5 text-xs sm:text-sm"
              >
                Reset Filter
              </button>
            </div>
          </div>

          <div className="w-full lg:w-3/4 flex-1 flex flex-col gap-3.5 sm:gap-4">
            <section className="bg-[#1C231F] rounded-2xl sm:rounded-[28px] px-4 sm:px-6 py-7 sm:py-9 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-md">
              <div className="absolute top-0 left-0 w-56 h-56 bg-[#009A44] rounded-full mix-blend-screen filter blur-[90px] opacity-20 pointer-events-none" />
              <div className="absolute bottom-0 right-0 w-56 h-56 bg-[#4ADE80] rounded-full mix-blend-screen filter blur-[90px] opacity-10 pointer-events-none" />

              <h1
                className="text-xl sm:text-2xl md:text-3xl font-land-heading font-bold text-white mb-4 sm:mb-5 relative z-10 text-center"
                style={{ textWrap: "balance" }}
              >
                Pantau <span className="text-[#4ADE80]">Pesanan</span> Anda.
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
                  className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-3xl p-4 animate-pulse h-28"
                />
              ))}

            {!loading && error && (
              <div className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-3xl p-7 text-center shadow-2xs">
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
              <div className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-3xl p-7 text-center shadow-2xs">
                <Leaf className="w-10 h-10 text-[#E8E0D5] mx-auto mb-2.5" />
                <p className="font-bold text-land-ink text-base sm:text-lg mb-1">
                  Belum ada pesanan
                </p>
                <p className="text-land-muted text-xs sm:text-sm mb-4">
                  Mulai berbelanja di marketplace untuk melihat pesanan di sini.
                </p>
                <Link
                  href="/marketplace"
                  className="btn-clay-primary px-6 py-2.5 text-xs sm:text-sm inline-flex"
                >
                  Jelajahi Marketplace
                </Link>
              </div>
            )}

            {!loading &&
              !error &&
              orders.length > 0 &&
              visibleOrders.length === 0 && (
                <div className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-3xl p-7 text-center shadow-2xs">
                  <Search className="w-10 h-10 text-[#E8E0D5] mx-auto mb-2.5" />
                  <p className="font-bold text-land-ink text-base sm:text-lg mb-1">
                    Tidak ada pesanan yang cocok
                  </p>
                  <p className="text-land-muted text-xs sm:text-sm mb-4">
                    Coba ubah kata kunci atau filter status.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setStatusFilter("");
                      setTimeFilter("semua");
                    }}
                    className="btn-clay-secondary px-6 py-2.5 text-xs sm:text-sm inline-flex"
                  >
                    Reset Filter
                  </button>
                </div>
              )}

            {!loading &&
              !error &&
              paginatedOrders.map((order) => {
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
                const isExpanded = expandedOrderIds[order.id] !== false;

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

                const renderTopSideButtons = () => {
                  if (order.status !== "selesai") return null;

                  return (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(!order.reviews || order.reviews.length === 0) && (
                        <Link
                          href={`/marketplace/${order.product?.id || order.items?.[0]?.product_id || order.items?.[0]?.product?.id || ""}`}
                          className={`${actionBtnBase} bg-amber-500 hover:bg-amber-600 text-white active:scale-95 cursor-pointer`}
                        >
                          <Star className="w-3.5 h-3.5 fill-white text-white shrink-0" />
                          Ulas Produk
                        </Link>
                      )}
                      <Link
                        href="/marketplace"
                        className={`${actionBtnBase} bg-[#009A44] hover:bg-[#008139] text-white active:scale-95`}
                      >
                        Beli Lagi
                      </Link>
                    </div>
                  );
                };

                const renderBottomActionButtons = () => {
                  return (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {order.status !== "selesai" && (
                        <>
                          {canConfirmReceipt && (
                            <button
                              type="button"
                              onClick={() => handleOpenConfirmModal(order)}
                              disabled={confirmLoadingId === order.id}
                              className={`${actionBtnBase} bg-[#009A44] hover:bg-[#008139] text-white active:scale-95 disabled:opacity-60 cursor-pointer`}
                            >
                              {confirmLoadingId === order.id ? (
                                <>
                                  <svg
                                    className="animate-spin h-3.5 w-3.5 text-white shrink-0"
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
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  Pesanan Diterima
                                </>
                              )}
                            </button>
                          )}

                          {isPendingDelivery && (
                            <button
                              type="button"
                              aria-disabled="true"
                              onClick={(e) => e.preventDefault()}
                              title="Pesanan belum sampai di lokasi Anda."
                              className={`${actionBtnBase} bg-blue-100 text-blue-700 border border-blue-200 cursor-not-allowed select-none`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                              Pesanan Diterima
                            </button>
                          )}

                          {(order.status === "dikirim" ||
                            order.shipment ||
                            order.metode_pengiriman === "logistik") && (
                            <Link
                              href={`/pesanan/${order.id}/lacak`}
                              className={`${actionBtnBase} bg-[#1C231F] hover:bg-[#2C3930] text-white active:scale-95`}
                            >
                              <MapPin className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" />
                              Lacak
                            </Link>
                          )}

                          {(order.status === "menunggu_pembayaran" ||
                            order.status === "menunggu_konfirmasi") && (
                            <button
                              type="button"
                              onClick={() => handleOpenCancelModal(order)}
                              disabled={cancelLoadingId === order.id}
                              className={`${actionBtnBase} border border-red-300 bg-white text-red-600 hover:bg-red-50 disabled:opacity-60 cursor-pointer`}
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
                        className={`${actionBtnBase} border border-[#E8E0D5] bg-white text-[#1C231F] hover:bg-[#F5F2EB]`}
                      >
                        Detail
                      </Link>
                    </div>
                  );
                };

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 shadow-[0_6px_20px_rgba(44,57,48,0.04)] flex flex-col gap-2.5 group hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8E0D5]/60">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-land-warm flex items-center justify-center shrink-0">
                          <Receipt className="w-4 h-4 text-[#009A44]" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] font-bold text-land-muted uppercase tracking-widest block leading-none mb-0.5">
                            ID Pesanan
                          </span>
                          <span className="font-mono font-bold text-land-ink text-xs sm:text-[13px] truncate block">
                            {orderId}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-bold text-land-muted hidden sm:inline">
                          {formatDate(order.created_at)}
                        </span>
                        <div
                          className={`px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${statusBg} ${statusColor}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {statusLabel}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleOrderExpand(order.id)}
                          aria-expanded={isExpanded}
                          aria-label={
                            isExpanded
                              ? "Tutup rincian pesanan"
                              : "Buka rincian pesanan"
                          }
                          title={
                            isExpanded
                              ? "Tutup rincian pesanan"
                              : "Buka rincian pesanan"
                          }
                          className="w-7 h-7 rounded-full border border-[#E8E0D5] bg-[#FBFAF7] hover:bg-[#F5F2EB] text-land-ink flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <>
                        <div className="flex flex-col lg:flex-row lg:items-stretch lg:justify-start gap-3 lg:gap-5">
                          <div className="w-full lg:w-fit lg:pl-2 max-w-full divide-y divide-[#E8E0D5]/50">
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
                                    className="py-1.5 first:pt-0 last:pb-0 grid grid-cols-[44px_minmax(135px,200px)_100px] items-center gap-3 sm:gap-4"
                                  >
                                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F0F5F1] shrink-0 border border-[#E8E0D5]/50 overflow-hidden flex items-center justify-center">
                                      {pImg ? (
                                        <img
                                          src={getProductImageUrl(pImg)}
                                          alt={pName}
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-[#009A44]/25" />
                                      )}
                                    </div>

                                    <div className="min-w-0">
                                      <h3 className="font-land-heading font-bold text-xs sm:text-sm text-land-ink leading-tight truncate">
                                        {pName}
                                      </h3>
                                      <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-land-muted font-medium leading-tight mt-0.5">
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

                                    <div className="text-center shrink-0">
                                      {itemSubtotal !== null &&
                                      itemSubtotal > 0 ? (
                                        <span className="text-xs sm:text-[13px] font-bold text-land-ink">
                                          {formatRupiah(itemSubtotal)}
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <div className="grid grid-cols-[44px_minmax(135px,200px)_100px] items-center gap-3 sm:gap-4 py-0.5">
                                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F0F5F1] border border-[#E8E0D5]/50 flex items-center justify-center shrink-0">
                                  <Leaf className="w-4 h-4 text-[#009A44]/25" />
                                </div>
                                <div>
                                  <h3 className="font-land-heading font-bold text-xs sm:text-sm text-land-ink">
                                    Pesanan AgroWaste
                                  </h3>
                                  {order.quantity_kg && (
                                    <p className="text-[11px] text-land-muted font-medium">
                                      {order.quantity_kg} kg
                                    </p>
                                  )}
                                </div>
                                <div className="text-center" />
                              </div>
                            )}

                            {isShipping && (
                              <div className="pt-1.5">
                                <div
                                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    isDeliveredByCourier
                                      ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                                      : "bg-amber-50 border border-amber-200 text-amber-700"
                                  }`}
                                >
                                  <Truck className="w-3 h-3 shrink-0" />
                                  <span>
                                    {isDeliveredByCourier
                                      ? "Sudah sampai di lokasi pengiriman"
                                      : "Sedang dalam perjalanan"}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="hidden lg:flex items-stretch flex-1 min-w-0">
                            <div className="w-px bg-[#E8E0D5]/70 my-1 mr-5 shrink-0" />
                            <div className="flex-1 flex flex-col justify-center gap-2.5 py-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-col items-start justify-center min-w-[115px]">
                                  <span className="text-[9px] font-bold text-land-muted uppercase tracking-wider mb-0.5">
                                    Total Pesanan ({orderItems.length} produk)
                                  </span>
                                  <span className="text-base xl:text-lg font-bold text-[#009A44] leading-tight">
                                    {formatRupiah(order.total_price)}
                                  </span>
                                </div>

                                {renderTopSideButtons()}
                              </div>

                              <div className="pt-2.5 border-t border-[#E8E0D5]/70 flex items-center justify-start">
                                {renderBottomActionButtons()}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="lg:hidden flex flex-col gap-2 bg-land-warm px-3 py-2.5 rounded-xl">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-bold text-land-muted uppercase tracking-wider block">
                                {formatDate(order.created_at)} • (
                                {orderItems.length} produk)
                              </span>
                              <span className="text-xs sm:text-sm font-bold text-[#009A44]">
                                {formatRupiah(order.total_price)}
                              </span>
                            </div>

                            {renderTopSideButtons()}
                          </div>

                          <div className="pt-2 border-t border-[#E8E0D5]/80 flex items-center justify-start">
                            {renderBottomActionButtons()}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

            {!loading && !error && visibleOrders.length > 0 && (
              <div className="bg-white border border-[#E8E0D5] rounded-2xl sm:rounded-3xl px-4 py-3 shadow-[0_6px_20px_rgba(44,57,48,0.04)] flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-land-muted font-medium">
                  Menampilkan{" "}
                  <span className="font-bold text-land-ink">
                    {(safeCurrentPage - 1) * PAGE_SIZE + 1}
                  </span>
                  –
                  <span className="font-bold text-land-ink">
                    {Math.min(
                      safeCurrentPage * PAGE_SIZE,
                      visibleOrders.length,
                    )}
                  </span>{" "}
                  dari{" "}
                  <span className="font-bold text-land-ink">
                    {visibleOrders.length}
                  </span>{" "}
                  pesanan (maks. {PAGE_SIZE}/halaman)
                </span>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePageChange(safeCurrentPage - 1)}
                      disabled={safeCurrentPage === 1}
                      aria-label="Halaman sebelumnya"
                      className="h-8 px-2.5 rounded-xl border border-[#E8E0D5] bg-white hover:bg-[#F5F2EB] text-land-ink text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Prev</span>
                    </button>

                    {pageNumbers.map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handlePageChange(page)}
                        aria-current={
                          safeCurrentPage === page ? "page" : undefined
                        }
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          safeCurrentPage === page
                            ? "bg-[#009A44] text-white"
                            : "border border-[#E8E0D5] bg-white hover:bg-[#F5F2EB] text-land-ink"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => handlePageChange(safeCurrentPage + 1)}
                      disabled={safeCurrentPage === totalPages}
                      aria-label="Halaman berikutnya"
                      className="h-8 px-2.5 rounded-xl border border-[#E8E0D5] bg-white hover:bg-[#F5F2EB] text-land-ink text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {orderToConfirm && popupTop !== null && (
        <div
          style={{
            top: `${popupTop}px`,
            opacity: popupVisible ? 1 : 0,
            transform: popupVisible
              ? "translate(-50%, -50%) scale(1)"
              : "translate(-50%, -44%) scale(0.96)",
          }}
          className="absolute left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md pointer-events-auto transition-all duration-200 ease-out"
        >
          <div className="bg-white w-full rounded-[28px] shadow-2xl overflow-hidden relative p-6 sm:p-7 border border-[#E8E0D5]">
            <button
              type="button"
              onClick={closePopup}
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
                onClick={closePopup}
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

      {orderToCancel && popupTop !== null && (
        <div
          style={{
            top: `${popupTop}px`,
            opacity: popupVisible ? 1 : 0,
            transform: popupVisible
              ? "translate(-50%, -50%) scale(1)"
              : "translate(-50%, -44%) scale(0.96)",
          }}
          className="absolute left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md pointer-events-auto transition-all duration-200 ease-out"
        >
          <div className="bg-white w-full rounded-[28px] shadow-2xl overflow-hidden relative p-6 sm:p-7 border border-[#E8E0D5]">
            <button
              type="button"
              onClick={closePopup}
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
                onClick={closePopup}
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