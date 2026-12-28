"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  ORDERS_PER_PAGE,
  Order,
  TAB_MAP,
} from "@/components/seller/orders/orderHelpers";
import { OrderActionModals } from "@/components/seller/orders/OrderActionModals";
import { OrderDetailView } from "@/components/seller/orders/OrderDetailView";
import { OrderListSection } from "@/components/seller/orders/OrderListSection";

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
      const res = await apiFetch(`/orders/${order.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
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

  const openConfirmModal = (order: Order) => {
    setConfirmingOrder(order);
    setActionError(null);
  };

  const openRejectModal = (order: Order) => {
    setRejectingOrder(order);
    setRejectionReason("");
    setActionError(null);
  };

  return (
    <>
      {orderId ? (
        <OrderDetailView
          orderId={orderId}
          order={orders.find((o) => o.id === orderId)}
          loading={loading}
          processingId={processingId}
          actionError={actionError}
          onOpenConfirm={openConfirmModal}
          onOpenReject={openRejectModal}
          onShipOrder={(o) => handleUpdateStatus(o, "dikirim")}
        />
      ) : (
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

          <OrderListSection
            loading={loading}
            totalOrdersCount={orders.length}
            visibleCount={visible.length}
            paginatedOrders={paginatedOrders}
            search={search}
            onSearchChange={setSearch}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            paymentFilter={paymentFilter}
            onPaymentFilterChange={setPaymentFilter}
            sortOrder={sortOrder}
            onToggleSort={() =>
              setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
            }
            safePage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            processingId={processingId}
            onOpenConfirm={openConfirmModal}
            onOpenReject={openRejectModal}
            onShipOrder={(o) => handleUpdateStatus(o, "dikirim")}
          />
        </div>
      )}

      <OrderActionModals
        confirmingOrder={confirmingOrder}
        rejectingOrder={rejectingOrder}
        rejectionReason={rejectionReason}
        setRejectionReason={setRejectionReason}
        processingId={processingId}
        actionError={actionError}
        onCloseConfirm={() => setConfirmingOrder(null)}
        onCloseReject={() => setRejectingOrder(null)}
        onConfirm={(o) => handleProcess(o, "dikonfirmasi")}
        onReject={(o, reason) => handleProcess(o, "ditolak", reason)}
      />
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