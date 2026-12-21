"use client";

import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Shipment } from "@/types/shipment";
import {
  isCompletedStatus,
  isOngoingStatus,
} from "@/utils/shipmentPageHelpers";
import { useShipmentProofs } from "@/hooks/useShipmentProofs";
import { ShipmentFilterToolbar } from "@/components/courier/shipments/ShipmentFilterToolbar";
import { ShipmentCard } from "@/components/courier/shipments/ShipmentCard";
import { ShipmentTrackingSidebar } from "@/components/courier/shipments/ShipmentTrackingSidebar";
import { UpdateStatusModal } from "@/components/courier/shipments/UpdateStatusModal";

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Semua");
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(
    null,
  );

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState<{
    id: string;
    status: string;
  } | null>(null);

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

  const visibleShipments = useMemo(() => {
    const query = search.toLowerCase();
    return shipments.filter((s) => {
      if (activeTab === "Sedang Berjalan" && !isOngoingStatus(s.status))
        return false;
      if (activeTab === "Selesai" && !isCompletedStatus(s.status)) return false;
      if (activeTab === "Dijadwalkan" && s.status !== "dijadwalkan")
        return false;

      const num = s.order?.order_number || s.id;
      const dest = s.order?.alamat_pengiriman || "";
      return (
        num.toLowerCase().includes(query) || dest.toLowerCase().includes(query)
      );
    });
  }, [shipments, activeTab, search]);

  useEffect(() => {
    if (visibleShipments.length === 0) {
      setSelectedShipment(null);
    } else if (
      !selectedShipment ||
      !visibleShipments.some((s) => s.id === selectedShipment.id)
    ) {
      setSelectedShipment(visibleShipments[0]);
    }
  }, [visibleShipments, selectedShipment]);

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

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-courier-textprimary mb-1">
          Daftar Pengiriman
        </h2>
        <p className="text-sm text-courier-textsecondary">
          Kelola rute, navigasi GPS, dan laporkan status pengiriman Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Filter & Shipment Cards */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <ShipmentFilterToolbar
            search={search}
            onSearchChange={setSearch}
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />

          <div className="space-y-4">
            {loading && (
              <div className="p-12 text-center text-courier-textsecondary text-sm animate-pulse">
                Memuat daftar pengiriman...
              </div>
            )}
            {!loading && visibleShipments.length === 0 && (
              <div className="p-12 text-center text-courier-textsecondary text-sm">
                Tidak ada jadwal pengiriman ditemukan.
              </div>
            )}
            {!loading &&
              visibleShipments.map((shipment) => {
                const proofKey = shipment.order?.id || shipment.id;
                return (
                  <ShipmentCard
                    key={shipment.id}
                    shipment={shipment}
                    isSelected={selectedShipment?.id === shipment.id}
                    isUpdating={updatingId === shipment.id}
                    proof={getProofByKey(proofKey)}
                    onSelect={() => setSelectedShipment(shipment)}
                    onUpdateProof={(updates) =>
                      updateProofData(proofKey, updates)
                    }
                    onOpenStatusConfirm={(id, status) =>
                      setPendingStatusUpdate({ id, status })
                    }
                  />
                );
              })}
          </div>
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
    </div>
  );
}