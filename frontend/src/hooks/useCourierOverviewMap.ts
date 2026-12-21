"use client";

import { useEffect, useRef, useState } from "react";
import { Shipment } from "@/types/shipment";
import { isScheduledShipment } from "@/utils/courierHelpers";

interface LeafletMapInstance {
  setView: (coords: [number, number], zoom: number) => LeafletMapInstance;
  eachLayer: (cb: (layer: unknown) => void) => void;
  removeLayer: (layer: unknown) => void;
  fitBounds: (bounds: unknown, opts?: { padding: [number, number] }) => void;
  invalidateSize: () => void;
}

interface LeafletStatic {
  map: (id: string) => LeafletMapInstance;
  tileLayer: (
    url: string,
    opts: { attribution: string },
  ) => { addTo: (map: LeafletMapInstance) => void };
  marker: (coords: [number, number]) => {
    addTo: (map: LeafletMapInstance) => { bindPopup: (html: string) => void };
  };
  polyline: (
    points: [number, number][],
    opts: { color: string; weight: number; opacity: number },
  ) => { addTo: (map: LeafletMapInstance) => void };
  latLngBounds: (points: [number, number][]) => unknown;
  Marker: new (...args: unknown[]) => unknown;
  Polyline: new (...args: unknown[]) => unknown;
}

const DEFAULT_CENTER: [number, number] = [-7.9666, 112.6326];
const FALLBACK_COORDS: [number, number] = [-6.5971, 106.7973];

export function useCourierOverviewMap(
  containerId: string,
  shipments: Shipment[],
) {
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const mapRef = useRef<LeafletMapInstance | null>(null);

  useEffect(() => {
    const getL = () => (window as unknown as { L?: LeafletStatic }).L;

    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    if (getL()) {
      setLeafletLoaded(true);
      return;
    }

    if (!document.getElementById("leaflet-js")) {
      const script = document.createElement("script");
      script.id = "leaflet-js";
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = () => setLeafletLoaded(true);
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!leafletLoaded) return;
    const L = (window as unknown as { L?: LeafletStatic }).L;
    if (!L) return;

    if (!mapRef.current) {
      const map = L.map(containerId).setView(DEFAULT_CENTER, 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);
      mapRef.current = map;
    } else {
      const currentMap = mapRef.current;
      currentMap.eachLayer((layer) => {
        if (layer instanceof L.Marker || layer instanceof L.Polyline) {
          currentMap.removeLayer(layer);
        }
      });
    }

    const map = mapRef.current;
    const activeShipments = shipments.filter(
      (s) => s.status === "dalam_perjalanan" || isScheduledShipment(s.status),
    );
    const boundsPoints: [number, number][] = [];

    activeShipments.forEach((shipment, index) => {
      const peternak = shipment.order?.peternak?.peternak_profile;
      const pLat = peternak?.lat
        ? Number(peternak.lat)
        : FALLBACK_COORDS[0] + index * 0.01;
      const pLng = peternak?.lng
        ? Number(peternak.lng)
        : FALLBACK_COORDS[1] - index * 0.01;

      const dLat = pLat + 0.015;
      const dLng = pLng + 0.025;

      boundsPoints.push([pLat, pLng], [dLat, dLng]);

      const isTransit = shipment.status === "dalam_perjalanan";

      L.marker([pLat, pLng])
        .addTo(map)
        .bindPopup(
          `<b>Pickup #${index + 1}:</b> ${peternak?.nama_peternakan || "Peternak"}`,
        );

      L.marker([dLat, dLng])
        .addTo(map)
        .bindPopup(
          `<b>Kirim #${index + 1}:</b> ${shipment.order?.user?.name || "Pembeli"}`,
        );

      L.polyline(
        [
          [pLat, pLng],
          [dLat, dLng],
        ],
        {
          color: isTransit ? "#FF8A00" : "#2F5A28",
          weight: 3,
          opacity: 0.7,
        },
      ).addTo(map);
    });

    if (boundsPoints.length > 0) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [30, 30] });
    }

    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(timer);
  }, [containerId, leafletLoaded, shipments]);
}