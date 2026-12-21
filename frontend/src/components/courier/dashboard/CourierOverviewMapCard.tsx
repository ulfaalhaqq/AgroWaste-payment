"use client";

import React from "react";
import { Shipment } from "@/types/shipment";
import { useCourierOverviewMap } from "@/hooks/useCourierOverviewMap";

interface CourierOverviewMapCardProps {
  shipments: Shipment[];
  activeRoutesCount: number;
  scheduledCount: number;
}

const OVERVIEW_MAP_ID = "overview-map";

export function CourierOverviewMapCard({
  shipments,
  activeRoutesCount,
  scheduledCount,
}: CourierOverviewMapCardProps) {
  useCourierOverviewMap(OVERVIEW_MAP_ID, shipments);

  return (
    <div className="lg:col-span-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg sm:text-xl font-bold text-courier-textprimary">
          Peta Rute Aktif
        </h3>
        <span className="text-[11px] font-semibold text-courier-textsecondary">
          Pantauan Langsung
        </span>
      </div>

      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden shadow-2xs flex flex-col">
        <div
          id={OVERVIEW_MAP_ID}
          className="h-64 sm:h-72 bg-gray-100 w-full"
          style={{ zIndex: 1 }}
        />

        <div className="p-4 sm:p-5 grid grid-cols-2 gap-3 bg-courier-surfacewhite text-sm border-t border-courier-hairline">
          <div>
            <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
              RUTE AKTIF
            </span>
            <span className="text-xs sm:text-sm font-bold text-courier-textprimary font-tabular">
              {activeRoutesCount} Rute Sedang Berjalan
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
              RUTE ANTRIAN
            </span>
            <span className="text-xs sm:text-sm font-bold text-courier-textprimary font-tabular">
              {scheduledCount} Menunggu Konfirmasi
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}