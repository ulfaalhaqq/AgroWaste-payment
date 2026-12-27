"use client";

import React, { useEffect, useRef } from "react";
import { Crosshair, MapPin, Radio } from "lucide-react";

interface CourierLiveLocationCardProps {
  lat: string;
  lng: string;
  kecamatan: string;
  kabupaten: string;
  isDetectingGps: boolean;
  onDetectGps: () => void;
}

export default function CourierLiveLocationCard({
  lat,
  lng,
  kecamatan,
  kabupaten,
  isDetectingGps,
  onDetectGps,
}: CourierLiveLocationCardProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);

  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  const hasCoords = !isNaN(parsedLat) && !isNaN(parsedLng) && lat !== "" && lng !== "";
  const currentLat = hasCoords ? parsedLat : -7.8506069;
  const currentLng = hasCoords ? parsedLng : 112.135086;

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (!isMounted || !mapContainerRef.current) return;

      const liveIcon = L.divIcon({
        className: "courier-live-dot",
        html: `
          <div style="position:relative; width:20px; height:20px; display:flex; align-items:center; justify-content:center;">
            <span style="
              position:absolute;
              width:20px;
              height:20px;
              border-radius:9999px;
              background:rgba(16, 185, 129, 0.35);
              animation:ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></span>
            <span style="
              position:relative;
              width:11px;
              height:11px;
              border-radius:9999px;
              background:#059669;
              border:2px solid #ffffff;
              box-shadow:0 1px 4px rgba(0,0,0,0.3);
            "></span>
          </div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView([currentLat, currentLng], 14);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      const marker = L.marker([currentLat, currentLng], {
        icon: liveIcon,
      }).addTo(map);

      mapInstanceRef.current = map;
      markerRef.current = marker;

      setTimeout(() => map.invalidateSize(), 200);
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current && hasCoords) {
      markerRef.current.setLatLng([parsedLat, parsedLng]);
      mapInstanceRef.current.setView([parsedLat, parsedLng], 14, {
        animate: true,
      });
    }
  }, [hasCoords, parsedLat, parsedLng]);

  const locationText = [kecamatan, kabupaten].filter(Boolean).join(", ");

  return (
    <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-5 py-3.5 bg-courier-warmbg/40 border-b border-courier-hairline flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-emerald-600 animate-pulse shrink-0" />
          <h4 className="text-xs font-bold text-courier-primary">
            Live Location Kurir
          </h4>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {hasCoords ? "Aktif" : "Default"}
        </span>
      </div>

      {/* Mini Map Preview */}
      <div className="relative w-full h-44 bg-courier-warmbg/60 z-0">
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>

      {/* Info Koordinat & Tombol Perbarui GPS */}
      <div className="p-4 space-y-3 text-xs">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider">
              <MapPin className="w-3 h-3 shrink-0" />
              Titik Saat Ini
            </span>
            <p className="font-bold text-courier-textprimary truncate mt-0.5">
              {locationText || "Belum diatur"}
            </p>
            <p className="text-[11px] text-courier-textsecondary font-tabular mt-0.5">
              {hasCoords ? `${parsedLat.toFixed(6)}, ${parsedLng.toFixed(6)}` : "-"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDetectGps}
          disabled={isDetectingGps}
          className="w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-colors shadow-sm inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <Crosshair className="w-3.5 h-3.5" />
          <span>{isDetectingGps ? "Mendeteksi GPS..." : "Perbarui Lokasi Live"}</span>
        </button>
      </div>
    </div>
  );
}