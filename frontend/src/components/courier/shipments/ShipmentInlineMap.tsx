"use client";

import React from "react";
import { Shipment } from "@/types/shipment";
import { useShipmentTrackingMap } from "@/hooks/useShipmentTrackingMap";
import {
  isCompletedStatus,
  isOngoingStatus,
} from "@/utils/shipmentPageHelpers";

interface ShipmentInlineMapProps {
  shipment: Shipment;
}

export function ShipmentInlineMap({ shipment }: ShipmentInlineMapProps) {
  const containerId = `gis-map-mobile-${shipment.id}`;
  useShipmentTrackingMap(containerId, shipment);

  const progressWidth = isCompletedStatus(shipment.status)
    ? "100%"
    : isOngoingStatus(shipment.status)
      ? "50%"
      : "10%";

  return (
    <div className="bg-white border border-courier-hairline rounded-xl overflow-hidden shadow-2xs flex flex-col">
      <div className="px-3 py-2 flex justify-between items-center border-b border-courier-hairline bg-courier-warmbg/40">
        <span className="font-bold text-courier-textprimary text-[11px]">
          GIS Active Tracking
        </span>
        <span className="bg-green-100 text-green-700 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
          LIVE GPS
        </span>
      </div>

      <div
        id={containerId}
        className="h-44 w-full bg-[#EAE6E1]"
        style={{ zIndex: 1 }}
      />

      <div className="px-3 py-2 bg-white border-t border-courier-hairline/70 space-y-1.5">
        <div className="flex justify-between items-center text-[11px]">
          <span className="text-courier-textsecondary font-medium">
            Progres Pengantaran
          </span>
          <span className="font-bold text-courier-primary">
            {progressWidth}
          </span>
        </div>
        <div className="h-1.5 bg-courier-warmbg rounded-full overflow-hidden">
          <div
            className="h-full bg-courier-primary rounded-full transition-all duration-300"
            style={{ width: progressWidth }}
          />
        </div>
      </div>
    </div>
  );
}