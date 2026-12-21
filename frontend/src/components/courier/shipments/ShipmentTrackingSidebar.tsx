"use client";

import React from "react";
import { Shipment } from "@/types/shipment";
import { useShipmentTrackingMap } from "@/hooks/useShipmentTrackingMap";
import {
  isCompletedStatus,
  isOngoingStatus,
} from "@/utils/shipmentPageHelpers";

interface ShipmentTrackingSidebarProps {
  selectedShipment: Shipment | null;
}

const GIS_MAP_ID = "gis-map";

export function ShipmentTrackingSidebar({
  selectedShipment,
}: ShipmentTrackingSidebarProps) {
  useShipmentTrackingMap(GIS_MAP_ID, selectedShipment);

  const progressWidth = !selectedShipment
    ? "0%"
    : isCompletedStatus(selectedShipment.status)
      ? "100%"
      : isOngoingStatus(selectedShipment.status)
        ? "50%"
        : "10%";

  return (
    <div className="lg:col-span-5 xl:col-span-4 space-y-6">
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden shadow-sm sticky top-24">
        <div className="p-4 flex justify-between items-center border-b border-courier-hairline bg-white">
          <h3 className="font-bold text-courier-textprimary text-sm">
            GIS Active Tracking
          </h3>
          <span className="bg-green-100 text-green-700 text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
            LIVE
          </span>
        </div>

        <div
          id={GIS_MAP_ID}
          className="h-80 w-full bg-[#EAE6E1]"
          style={{ zIndex: 1, minHeight: "320px" }}
        />

        {selectedShipment ? (
          <div className="p-5 space-y-4 bg-white">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-courier-textsecondary">
                Rute ID
              </span>
              <span className="font-bold text-courier-textprimary">
                #
                {selectedShipment.order?.order_number ||
                  selectedShipment.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-courier-textsecondary">
                Penerima
              </span>
              <span className="font-bold text-courier-textprimary">
                {selectedShipment.order?.user?.name || "Mitra Pembeli"}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-courier-textsecondary">
                Status GPS
              </span>
              <span className="font-bold text-courier-primary">Terhubung</span>
            </div>
            <div className="h-1.5 bg-courier-warmbg rounded-full overflow-hidden">
              <div
                className="h-full bg-courier-primary rounded-full transition-all duration-300"
                style={{ width: progressWidth }}
              />
            </div>
          </div>
        ) : (
          <div className="p-5 text-center text-xs text-courier-textsecondary bg-white">
            Pilih pengiriman untuk melihat detail pelacakan rute.
          </div>
        )}
      </div>
    </div>
  );
}