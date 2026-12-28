"use client";

import React, { useEffect, useRef } from "react";

interface SellerLocationMapPickerProps {
  lat: string;
  lng: string;
  onChange: (newLat: string, newLng: string) => void;
}

export default function SellerLocationMapPicker({
  lat,
  lng,
  onChange,
}: SellerLocationMapPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);

  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  const currentLat =
    !isNaN(parsedLat) && lat !== "" ? parsedLat : -7.8924;
  const currentLng =
    !isNaN(parsedLng) && lng !== "" ? parsedLng : 112.6563;

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      if (!isMounted || !mapContainerRef.current) return;

      const customIcon = L.divIcon({
        className: "custom-seller-pin",
        html: `
          <div style="
            width: 34px;
            height: 34px;
            background: #33463B;
            border: 3px solid #ffffff;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="
              width: 10px;
              height: 10px;
              background: #ffffff;
              border-radius: 50%;
            "></div>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
      });

      const map = L.map(mapContainerRef.current).setView(
        [currentLat, currentLng],
        15,
      );

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const marker = L.marker([currentLat, currentLng], {
        draggable: true,
        icon: customIcon,
      }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onChange(pos.lat.toFixed(6), pos.lng.toFixed(6));
      });

      map.on("click", (e: import("leaflet").LeafletMouseEvent) => {
        marker.setLatLng(e.latlng);
        onChange(e.latlng.lat.toFixed(6), e.latlng.lng.toFixed(6));
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;

      setTimeout(() => {
        map.invalidateSize();
      }, 200);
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
    if (
      mapInstanceRef.current &&
      markerRef.current &&
      !isNaN(parsedLat) &&
      !isNaN(parsedLng) &&
      lat !== "" &&
      lng !== ""
    ) {
      const currentPos = markerRef.current.getLatLng();
      if (
        Math.abs(currentPos.lat - parsedLat) > 0.00001 ||
        Math.abs(currentPos.lng - parsedLng) > 0.00001
      ) {
        markerRef.current.setLatLng([parsedLat, parsedLng]);
        mapInstanceRef.current.setView([parsedLat, parsedLng], 15, {
          animate: true,
        });
      }
    }
  }, [lat, lng, parsedLat, parsedLng]);

  return (
    <div className="space-y-2">
      <div className="relative w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-seller-hairline shadow-inner z-0">
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>
      <p className="text-[11px] text-seller-textsecondary">
        Geser pin hijau atau klik langsung pada peta untuk menyesuaikan titik
        lokasi peternakan yang paling akurat.
      </p>
    </div>
  );
}