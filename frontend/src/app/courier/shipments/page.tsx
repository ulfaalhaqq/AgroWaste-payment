"use client";

import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Shipment } from "@/types/shipment";
import {
  isCompletedStatus,
  isOngoingStatus,
} from "@/utils/shipmentPageHelpers";
import { useShipmentProofs } from "@/hooks/useShipmentProofs";
import {
  PaymentFilterOption,
  ShipmentFilterToolbar,
  SortOrderOption,
} from "@/components/courier/shipments/ShipmentFilterToolbar";
import { ShipmentCard } from "@/components/courier/shipments/ShipmentCard";
import { ShipmentPagination } from "@/components/courier/shipments/ShipmentPagination";
import { ShipmentTrackingSidebar } from "@/components/courier/shipments/ShipmentTrackingSidebar";
import { UpdateStatusModal } from "@/components/courier/shipments/UpdateStatusModal";
import { RejectShipmentModal } from "@/components/courier/shipments/RejectShipmentModal";

const ITEMS_PER_PAGE = 5;

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Semua");
  const [paymentFilter, setPaymentFilter] =
    useState<PaymentFilterOption>("all");
  const [sortOrder, setSortOrder] = useState<SortOrderOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(
    null,
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState<{
    id: string;
    status: string;
  } | null>(null);

  const [pendingRejectId, setPendingRejectId] = useState<string | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);

  const { getProofByKey, updateProofData } = useShipmentProofs();

  const fetchShipments = async () => {
    try {
      const res = await apiFetch("/logistik/shipments");
      const json = await res.json();
      if (res.ok && json.success) {
        const list = (json.data as Shipment[]) || [];
        setShipments(list);
        if (list.length > 0) {
          setSelectedShipment(
            (prev) => list.find((s) => s.id === prev?.id) || list[0],
          );
        }
      }
    } catch {
      console.error("Gagal memuat data pengiriman.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  // Filter status, pembayaran, pencarian, dan urutkan terbaru/terlama
  const filteredShipments = useMemo(() => {
    const query = search.toLowerCase();

    return shipments
      .filter((s) => {
        if (activeTab === "Sedang Berjalan" && !isOngoingStatus(s.status))
          return false;
        if (activeTab === "Selesai" && !isCompletedStatus(s.status))
          return false;
        if (activeTab === "Dijadwalkan" && s.status !== "dijadwalkan")
          return false;

        const proofKey = s.order?.id || s.id;
        const isPaid = getProofByKey(proofKey).isOngkirPaid;
        if (paymentFilter === "paid" && !isPaid) return false;
        if (paymentFilter === "unpaid" && isPaid) return false;

        const num = s.order?.order_number || s.id;
        const dest = s.order?.alamat_pengiriman || "";
        return (
          num.toLowerCase().includes(query) ||
          dest.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const timeA = new Date(a.created_at).getTime();
        const timeB = new Date(b.created_at).getTime();
        return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
      });
  }, [shipments, activeTab, paymentFilter, search, sortOrder, getProofByKey]);

  // Reset halaman ke 1 saat filter/search/urutan berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [search, activeTab, paymentFilter, sortOrder]);

  // Potong 5 data untuk halaman aktif
  const totalPages = Math.max(
    1,
    Math.ceil(filteredShipments.length / ITEMS_PER_PAGE),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedShipments = useMemo(() => {
    const startIdx = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredShipments.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredShipments, safeCurrentPage]);

  // Sinkronkan pilihan peta GIS dengan daftar pada halaman aktif
  useEffect(() => {
    if (paginatedShipments.length === 0) {
      setSelectedShipment(null);
    } else if (
      !selectedShipment ||
      !paginatedShipments.some((s) => s.id === selectedShipment.id)
    ) {
      setSelectedShipment(paginatedShipments[0]);
    }
  }, [paginatedShipments, selectedShipment]);

  const tabs = useMemo(
    () => [
      { label: "Semua", count: shipments.length },
      {
        label: "Dijadwalkan",
        count: shipments.filter((s) => s.status === "dijadwalkan").length,
      },
      {
        label: "Sedang Berjalan",
        count: shipments.filter((s) => isOngoingStatus(s.status)).length,
      },
      {
        label: "Selesai",
        count: shipments.filter((s) => isCompletedStatus(s.status)).length,
      },
    ],
    [shipments],
  );

  const handleUpdateStatus = async (
    id: string,
    newStatus: string,
    notes = "",
  ) => {
    setUpdatingId(id);
    try {
      const res = await apiFetch(`/logistik/shipments/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({
          status: newStatus,
          tracking_notes: notes || null,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        await fetchShipments();
      }
    } catch (e) {
      console.error("Gagal memperbarui status pengiriman.", e);
    } finally {
      setUpdatingId(null);
      setPendingStatusUpdate(null);
    }
  };

  const handleConfirmReject = async (shipmentId: string) => {
    setIsRejecting(true);
    try {
      const res = await apiFetch(`/logistik/shipments/${shipmentId}/reject`, {
        method: "POST",
      });
      const json = await res.json();

      if (!res.ok || !json?.success) {
        alert(json?.message || "Gagal menolak tugas.");
        return;
      }

      alert(json?.message || "Tugas ditolak dan dialihkan ke kurir lain.");
      setPendingRejectId(null);
      await fetchShipments();
    } catch {
      alert("Terjadi kesalahan jaringan saat menolak tugas.");
    } finally {
      setIsRejecting(false);
    }
  };

  return (
    <div className="space-y-5 pb-16">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-courier-textprimary">
          Daftar Pengiriman
        </h2>
        <p className="text-xs sm:text-sm text-courier-textsecondary mt-0.5">
          Kelola rute, navigasi GPS, dan laporkan status pengiriman Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left Column: Filter, List (5 per halaman) & Paginasi */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <ShipmentFilterToolbar
            search={search}
            onSearchChange={setSearch}
            paymentFilter={paymentFilter}
            onPaymentFilterChange={setPaymentFilter}
            sortOrder={sortOrder}
            onToggleSortOrder={() =>
              setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))
            }
            filteredTotal={filteredShipments.length}
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />

          <div className="space-y-3">
            {loading && (
              <div className="p-8 text-center text-courier-textsecondary text-xs animate-pulse">
                Memuat daftar pengiriman...
              </div>
            )}
            {!loading && paginatedShipments.length === 0 && (
              <div className="p-8 text-center text-courier-textsecondary text-xs">
                Tidak ada jadwal pengiriman ditemukan.
              </div>
            )}
            {!loading &&
              paginatedShipments.map((shipment, idx) => {
                const proofKey = shipment.order?.id || shipment.id;
                const itemNumber =
                  (safeCurrentPage - 1) * ITEMS_PER_PAGE + idx + 1;

                return (
                  <ShipmentCard
                    key={shipment.id}
                    itemNumber={itemNumber}
                    shipment={shipment}
                    isSelected={selectedShipment?.id === shipment.id}
                    isUpdating={
                      updatingId === shipment.id ||
                      (isRejecting && pendingRejectId === shipment.id)
                    }
                    proof={getProofByKey(proofKey)}
                    onSelect={() => setSelectedShipment(shipment)}
                    onUpdateProof={(updates) =>
                      updateProofData(proofKey, updates)
                    }
                    onOpenStatusConfirm={(id, status) =>
                      setPendingStatusUpdate({ id, status })
                    }
                    onOpenRejectConfirm={(id) => setPendingRejectId(id)}
                  />
                );
              })}
          </div>

          {!loading && (
            <ShipmentPagination
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              totalItems={filteredShipments.length}
              pageSize={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          )}
        </div>

        {/* Right Column: Map & GIS */}
        <ShipmentTrackingSidebar selectedShipment={selectedShipment} />
      </div>

      {/* Modal Catatan & Konfirmasi Status */}
      <UpdateStatusModal
        pendingUpdate={pendingStatusUpdate}
        isSubmitting={Boolean(
          pendingStatusUpdate && updatingId === pendingStatusUpdate.id,
        )}
        onClose={() => setPendingStatusUpdate(null)}
        onConfirm={handleUpdateStatus}
      />

      {/* Modal Konfirmasi Tolak Tugas */}
      <RejectShipmentModal
        pendingRejectId={pendingRejectId}
        isSubmitting={isRejecting}
        onClose={() => setPendingRejectId(null)}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
}