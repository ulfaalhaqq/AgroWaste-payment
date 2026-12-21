"use client";

import React, { useEffect, useRef, useState } from "react";
import { Shipment } from "@/types/shipment";
import { useShipmentTrackingMap } from "@/hooks/useShipmentTrackingMap";
import {
  isCompletedStatus,
  isOngoingStatus,
} from "@/utils/shipmentPageHelpers";

interface ShipmentTrackingSidebarProps {
  selectedShipment: Shipment | null;
}

const GIS_MAP_ID = "gis-map-desktop";
const STICKY_TOP_PX = 84; // Jarak dari atas layar (di bawah navbar header)

export function ShipmentTrackingSidebar({
  selectedShipment,
}: ShipmentTrackingSidebarProps) {
  useShipmentTrackingMap(GIS_MAP_ID, selectedShipment);

  const wrapperRef = useRef<HTMLElement | null>(null);
  const [fixedStyle, setFixedStyle] = useState<{
    isFixed: boolean;
    left: number;
    width: number;
  }>({
    isFixed: false,
    left: 0,
    width: 0,
  });

  useEffect(() => {
    const updatePosition = () => {
      if (window.innerWidth < 1024 || !wrapperRef.current) {
        setFixedStyle((prev) =>
          prev.isFixed ? { isFixed: false, left: 0, width: 0 } : prev,
        );
        return;
      }

      const rect = wrapperRef.current.getBoundingClientRect();
      if (rect.top <= STICKY_TOP_PX) {
        setFixedStyle({
          isFixed: true,
          left: rect.left,
          width: rect.width,
        });
      } else {
        setFixedStyle((prev) =>
          prev.isFixed ? { isFixed: false, left: 0, width: 0 } : prev,
        );
      }
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);

    // Dengarkan juga scroll jika container <main> yang di-scroll (bukan window)
    document.addEventListener("scroll", updatePosition, {
      passive: true,
      capture: true,
    });

    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("scroll", updatePosition, true);
    };
  }, []);

  const progressWidth = !selectedShipment
    ? "0%"
    : isCompletedStatus(selectedShipment.status)
      ? "100%"
      : isOngoingStatus(selectedShipment.status)
        ? "50%"
        : "10%";

  return (
    <aside
      ref={wrapperRef}
      className="hidden lg:block lg:col-span-5 xl:col-span-4"
    >
      <div
        style={
          fixedStyle.isFixed
            ? {
                position: "fixed",
                top: `${STICKY_TOP_PX}px`,
                left: `${fixedStyle.left}px`,
                width: `${fixedStyle.width}px`,
                zIndex: 20,
              }
            : undefined
        }
        className="bg-courier-surfacewhite border border-courier-hairline rounded-xl overflow-hidden shadow-2xs transition-shadow"
      >
        <div className="px-4 py-3 flex justify-between items-center border-b border-courier-hairline bg-white">
          <h3 className="font-bold text-courier-textprimary text-xs sm:text-sm">
            GIS Active Tracking
          </h3>
          <span className="bg-green-100 text-green-700 text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
            LIVE
          </span>
        </div>

        <div
          id={GIS_MAP_ID}
          className="h-56 sm:h-64 w-full bg-[#EAE6E1]"
          style={{ zIndex: 1 }}
        />

        {selectedShipment ? (
          <div className="p-4 space-y-2.5 bg-white">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-courier-textsecondary">
                Rute ID
              </span>
              <span className="font-bold text-courier-textprimary">
                #
                {selectedShipment.order?.order_number ||
                  selectedShipment.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-courier-textsecondary">
                Penerima
              </span>
              <span className="font-bold text-courier-textprimary">
                {selectedShipment.order?.user?.name || "Mitra Pembeli"}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-courier-textsecondary">
                Status GPS
              </span>
              <span className="font-bold text-courier-primary">Terhubung</span>
            </div>
            <div className="h-1.5 bg-courier-warmbg rounded-full overflow-hidden pt-0.5">
              <div
                className="h-full bg-courier-primary rounded-full transition-all duration-300"
                style={{ width: progressWidth }}
              />
            </div>
          </div>
        ) : (
          <div className="p-4 text-center text-xs text-courier-textsecondary bg-white">
            Pilih pengiriman untuk melihat detail pelacakan rute.
          </div>
        )}
      </div>
    </aside>
  );
}