"use client";

import React, { useState, useEffect, useMemo } from "react";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/admin/Toast";
import { CreateCourierModal } from "@/components/admin/users/CreateCourierModal";
import { LogisticsStatsGrid } from "@/components/admin/logistics/LogisticsStatsGrid";
import { LogisticsFilterToolbar } from "@/components/admin/logistics/LogisticsFilterToolbar";
import { LogisticsTable } from "@/components/admin/logistics/LogisticsTable";
import { AssignCourierModal } from "@/components/admin/logistics/AssignCourierModal";
import { LogisticsDetailModal } from "@/components/admin/logistics/LogisticsDetailModal";
import {
  calculateDistanceKm,
  type Courier,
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
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [courierFilter, setCourierFilter] =
    useState<CourierAssignFilter>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isChangeMode, setIsChangeMode] = useState(false);
  const [selectedCourierId, setSelectedCourierId] = useState("");
  const [detailData, setDetailData] = useState<{
    order: Order;
    shipment?: Shipment;
  } | null>(null);
  const [isCourierModalOpen, setIsCourierModalOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const shipmentsRes = await apiFetch("/admin/shipments");
      const couriersRes = await apiFetch("/admin/couriers");

      if (shipmentsRes.ok && couriersRes.ok) {
        const sJson = await shipmentsRes.json();
        const cJson = await couriersRes.json();

        setOrders(sJson.data.orders ?? []);
        setShipments(sJson.data.shipments ?? []);
        setCouriers(cJson.data ?? []);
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

  const handleAssignClick = (order: Order, isChange: boolean) => {
    setSelectedOrder(order);
    setIsChangeMode(isChange);

    const sellerLat = order.peternak?.peternak_profile?.lat;
    const sellerLng = order.peternak?.peternak_profile?.lng;

    const list = couriers.map((c) => ({
      id: c.id,
      dist: calculateDistanceKm(sellerLat, sellerLng, c.lat, c.lng),
    }));
    list.sort((a, b) => {
      if (a.dist === null && b.dist === null) return 0;
      if (a.dist === null) return 1;
      if (b.dist === null) return -1;
      return a.dist - b.dist;
    });

    setSelectedCourierId(list[0]?.id ?? couriers[0]?.id ?? "");
  };

  const handleConfirmAssign = async () => {
    if (!selectedOrder || !selectedCourierId) return;
    try {
      const res = await apiFetch("/admin/shipments/assign", {
        method: "POST",
        body: JSON.stringify({
          order_id: selectedOrder.id,
          logistik_profile_id: selectedCourierId,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        showToast(
          isChangeMode
            ? "Kurir pengiriman berhasil diubah."
            : "Kurir berhasil ditugaskan ke pesanan.",
          "success",
        );
        setSelectedOrder(null);
        fetchData();
      } else {
        showToast(json.message ?? "Gagal menugaskan kurir.", "error");
      }
    } catch {
      showToast("Gagal terhubung ke server.", "error");
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = orders.filter((order) => {
      const matchStatus =
        statusFilter === "ALL" ||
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

  const lateShipmentsCount = orders.filter((o) => {
    if (o.status !== "dikirim") return false;
    const shippedDate = new Date(o.updated_at);
    const timeDiffHours =
      (Date.now() - shippedDate.getTime()) / (1000 * 60 * 60);
    return timeDiffHours > 24;
  }).length;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-admin-textprimary mb-1">
            Manajemen Logistik
          </h2>
          <p className="text-sm text-admin-textsecondary">
            Pantau jadwal pengiriman dan penugasan kurir di lapangan.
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
        <div className="flex items-center gap-2 px-4 py-2.5 bg-admin-semred/5 border border-admin-semred/20 rounded-xl text-xs font-semibold text-admin-semred">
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
          {lateShipmentsCount} pengiriman sudah berjalan lebih dari 24 jam dan
          belum selesai.
        </div>
      )}

      {/* KPI Cards Ceper & Proporsional */}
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
          onAssignClick={handleAssignClick}
          onDetailClick={(order, shipment) => setDetailData({ order, shipment })}
        />
      </div>

      {/* Modal Tugaskan / Ubah Kurir */}
      <AssignCourierModal
        order={selectedOrder}
        isChangeMode={isChangeMode}
        couriers={couriers}
        selectedCourierId={selectedCourierId}
        onSelectCourier={setSelectedCourierId}
        onClose={() => setSelectedOrder(null)}
        onConfirm={handleConfirmAssign}
      />

      {/* Modal Detail (untuk status Selesai / Dibatalkan / Ditolak) */}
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