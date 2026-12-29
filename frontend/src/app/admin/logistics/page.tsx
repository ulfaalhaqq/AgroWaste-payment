"use client";

import React, { useState, useEffect, useMemo } from "react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/admin/Toast";
import { CreateCourierModal } from "@/components/admin/users/CreateCourierModal";
import { LogisticsStatsGrid } from "@/components/admin/logistics/LogisticsStatsGrid";
import { LogisticsFilterToolbar } from "@/components/admin/logistics/LogisticsFilterToolbar";
import { LogisticsTable } from "@/components/admin/logistics/LogisticsTable";
import { LogisticsDetailModal } from "@/components/admin/logistics/LogisticsDetailModal";
import {
  type CourierAssignFilter,
  type Order,
  type Shipment,
  type SortOrder,
  type StatusFilter,
} from "@/components/admin/logistics/logisticsTypes";

export default function AdminLogistics() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [courierFilter, setCourierFilter] =
    useState<CourierAssignFilter>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const [detailData, setDetailData] = useState<{
    order: Order;
    shipment?: Shipment;
  } | null>(null);
  const [isCourierModalOpen, setIsCourierModalOpen] = useState(false);

  const isOrderLate = (order: Order) => {
    if (order.status !== "dikirim") return false;
    const shippedDate = new Date(order.updated_at);
    return (Date.now() - shippedDate.getTime()) / (1000 * 60 * 60) > 24;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const shipmentsRes = await apiFetch("/admin/shipments");

      if (shipmentsRes.ok) {
        const sJson = await shipmentsRes.json();
        const rawOrders: Order[] = sJson.data.orders ?? [];

        // Kecualikan pesanan "Ambil di Peternakan" (self-pickup / tanpa kurir)
        const deliveryOrders = rawOrders.filter(
          (o) =>
            o.alamat_pengiriman &&
            !o.alamat_pengiriman.toLowerCase().includes("ambil di peternakan"),
        );

        setOrders(deliveryOrders);
        setShipments(sJson.data.shipments ?? []);
      } else {
        showToast("Gagal mengambil data dari server.", "error");
      }
    } catch {
      showToast("Terjadi kesalahan koneksi.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = orders.filter((order) => {
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "terlambat" && isOrderLate(order)) ||
        (statusFilter === "masalah" &&
          (order.status === "dibatalkan" || order.status === "ditolak")) ||
        order.status === statusFilter;

      const hasShipment = shipments.some((s) => s.order_id === order.id);
      const matchCourier =
        courierFilter === "ALL" ||
        (courierFilter === "assigned" && hasShipment) ||
        (courierFilter === "unassigned" && !hasShipment);

      const orderNumber = (
        order.order_number ?? order.id.substring(0, 8)
      ).toLowerCase();
      const sellerName = (
        order.peternak?.peternak_profile?.nama_peternakan ??
        order.peternak?.name ??
        ""
      ).toLowerCase();
      const buyerName = (order.user?.name ?? "").toLowerCase();

      const matchSearch =
        !q ||
        orderNumber.includes(q) ||
        sellerName.includes(q) ||
        buyerName.includes(q);

      return matchStatus && matchCourier && matchSearch;
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [orders, shipments, statusFilter, courierFilter, search, sortOrder]);

  const sedangKirimCount = orders.filter((o) => o.status === "dikirim").length;
  const terkirimCount = orders.filter((o) => o.status === "selesai").length;
  const masalahCount = orders.filter(
    (o) => o.status === "dibatalkan" || o.status === "ditolak",
  ).length;
  const lateShipmentsCount = orders.filter(isOrderLate).length;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-admin-textprimary mb-1">
            Manajemen Logistik
          </h2>
          <p className="text-sm text-admin-textsecondary">
            Pantau jadwal pengiriman dan penugasan kurir otomatis di lapangan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCourierModalOpen(true)}
            className="px-4 py-2.5 bg-admin-primary text-white font-bold text-xs rounded-xl hover:bg-admin-primary/90 flex items-center gap-2 transition-all shadow-sm cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Buat Akun Kurir
          </button>
          <button
            type="button"
            onClick={fetchData}
            className="px-4 py-2.5 bg-admin-surfacewhite text-admin-textsecondary font-bold text-xs border border-admin-hairline rounded-xl hover:bg-admin-warmbg flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18v3z"
              />
            </svg>
            Segarkan Data
          </button>
        </div>
      </div>

      {/* Info Terlambat */}
      {!loading && lateShipmentsCount > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 bg-admin-semred/5 border border-admin-semred/20 rounded-xl text-xs font-semibold text-admin-semred">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <span>
              {lateShipmentsCount} pengiriman sudah berjalan lebih dari 24 jam
              dan belum selesai.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              setStatusFilter(
                statusFilter === "terlambat" ? "ALL" : "terlambat",
              )
            }
            className="self-start sm:self-auto px-3 py-1 rounded-lg bg-admin-semred text-white text-[11px] font-bold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            {statusFilter === "terlambat" ? "Tampilkan Semua" : "Lihat Terlambat"}
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <LogisticsStatsGrid
        loading={loading}
        totalShipments={orders.length}
        sedangKirim={sedangKirimCount}
        terkirim={terkirimCount}
        masalah={masalahCount}
      />

      {/* Tabel & Filter */}
      <div className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl overflow-hidden">
        <LogisticsFilterToolbar
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          courierFilter={courierFilter}
          onCourierChange={setCourierFilter}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          totalFiltered={filteredOrders.length}
        />

        <LogisticsTable
          orders={filteredOrders}
          shipments={shipments}
          totalCount={orders.length}
          loading={loading}
          onDetailClick={(order, shipment) => setDetailData({ order, shipment })}
        />
      </div>

      {/* Modal Detail */}
      <LogisticsDetailModal
        data={detailData}
        onClose={() => setDetailData(null)}
      />

      {/* Reuse Modal Buat Akun Kurir dari modul users */}
      <CreateCourierModal
        isOpen={isCourierModalOpen}
        onClose={() => setIsCourierModalOpen(false)}
        onSuccess={() => {
          showToast("Akun Kurir berhasil dibuat!", "success");
          fetchData();
        }}
        onError={(msg) => showToast(msg, "error")}
      />
    </div>
  );
}