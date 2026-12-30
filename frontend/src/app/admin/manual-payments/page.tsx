"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ManualPaymentStatsGrid } from "@/components/admin/manual-payments/ManualPaymentStatsGrid";
import { ManualPaymentTable } from "@/components/admin/manual-payments/ManualPaymentTable";
import { ManualPaymentSidebar } from "@/components/admin/manual-payments/ManualPaymentSidebar";
import { ManualPaymentDetailModal } from "@/components/admin/manual-payments/ManualPaymentDetailModal";
import {
  getPaymentCategory,
  hasProof,
  isWaiting,
  type AdminBank,
  type ManualOrder,
  type PaymentStatusFilter,
  type SortOrder,
} from "@/components/admin/manual-payments/manualPaymentTypes";

export default function AdminManualPaymentsPage() {
  const [orders, setOrders] = useState<ManualOrder[]>([]);
  const [adminBank, setAdminBank] = useState<AdminBank | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<PaymentStatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [target, setTarget] = useState<ManualOrder | null>(null);
  const [processing, setProcessing] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const [shipRes, bankRes] = await Promise.all([
        apiFetch("/admin/shipments"),
        apiFetch("/config/admin-bank")
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
      ]);
      const json = await shipRes.json().catch(() => null);
      if (!shipRes.ok || !json?.success || !json.data) {
        setLoadError(json?.message ?? "Gagal memuat data pembayaran.");
        return;
      }
      const all: ManualOrder[] = Array.isArray(json.data.orders)
        ? json.data.orders
        : [];
      setOrders(all.filter((o) => o.metode_pembayaran === "manual"));
      if (bankRes?.success) setAdminBank(bankRes.data as AdminBank);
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

  const stats = useMemo(() => {
    const toCheck = orders.filter((o) => isWaiting(o) && hasProof(o));
    const noProof = orders.filter((o) => isWaiting(o) && !hasProof(o));
    const confirmed = orders.filter((o) => !isWaiting(o));
    const sum = (list: ManualOrder[]) =>
      list.reduce((acc, o) => acc + Number(o.total_price || 0), 0);

    return {
      toCheckCount: toCheck.length,
      toCheckTotal: sum(toCheck),
      noProofCount: noProof.length,
      noProofTotal: sum(noProof),
      confirmedCount: confirmed.length,
      confirmedTotal: sum(confirmed),
    };
  }, [orders]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders
      .filter((o) => {
        const cat = getPaymentCategory(o);
        if (statusFilter !== "ALL" && cat !== statusFilter) return false;
        if (!query) return true;
        return [o.order_number, o.user?.name, o.peternak?.name]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(query));
      })
      .sort((a, b) => {
        const diff =
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        return sortOrder === "newest" ? -diff : diff;
      });
  }, [orders, statusFilter, search, sortOrder]);

  const confirmPayment = async () => {
    if (!target) return;
    setProcessing(true);
    setModalError(null);
    try {
      const res = await apiFetch(
        `/admin/orders/${target.id}/confirm-manual-payment`,
        { method: "PUT" },
      );
      const json = await res.json().catch(() => null);

      if (!res.ok || json?.success === false) {
        setModalError(json?.message ?? "Gagal mengonfirmasi pembayaran.");
        return;
      }

      const no = target.order_number ?? target.id.slice(0, 8).toUpperCase();
      setTarget(null);
      setNotice({
        type: "success",
        text: json?.message ?? `Pembayaran pesanan #${no} dikonfirmasi.`,
      });
      await fetchAll();
    } catch {
      setModalError("Tidak dapat terhubung ke server.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-admin-textprimary mb-1">
            Transfer Manual
          </h2>
          <p className="text-xs sm:text-sm text-admin-textsecondary">
            Periksa bukti transfer pembeli dan konfirmasi pembayarannya.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchAll}
          disabled={refreshing}
          className="self-start sm:self-auto px-4 py-2 bg-admin-surfacewhite hover:bg-admin-warmbg border border-admin-hairline text-admin-textprimary font-bold text-xs rounded-xl flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-admin-primary ${refreshing ? "animate-spin" : ""}`}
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
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {loadError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {loadError}
        </div>
      )}

      <ManualPaymentStatsGrid loading={loading} {...stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2">
          <ManualPaymentTable
            items={visible}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            sortOrder={sortOrder}
            onToggleSort={() =>
              setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))
            }
            onViewDetail={(o) => {
              setTarget(o);
              setModalError(null);
            }}
          />
        </div>

        <ManualPaymentSidebar adminBank={adminBank} loading={loading} />
      </div>

      <ManualPaymentDetailModal
        order={target}
        processing={processing}
        error={modalError}
        onClose={() => {
          if (processing) return;
          setTarget(null);
          setModalError(null);
        }}
        onConfirm={confirmPayment}
      />
    </div>
  );
}