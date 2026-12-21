"use client";

import { useEffect, useRef, useState } from "react";
import { Shipment } from "@/types/shipment";
import {
  DEFAULT_MALANG_COORDS,
  extractShipmentCoordinates,
} from "@/utils/shipmentPageHelpers";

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
    addTo: (map: LeafletMapInstance) => {
      bindPopup: (html: string) => { openPopup: () => void };
    };
  };
  polyline: (
    points: [number, number][],
    opts: {
      color: string;
      weight: number;
      opacity: number;
      dashArray?: string;
    },
  ) => { addTo: (map: LeafletMapInstance) => void };
  latLngBounds: (points: [number, number][]) => unknown;
  Marker: new (...args: unknown[]) => unknown;
  Polyline: new (...args: unknown[]) => unknown;
}

export function useShipmentTrackingMap(
  containerId: string,
  selectedShipment: Shipment | null,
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
      const mapElem = document.getElementById(containerId);
      if (!mapElem) return;
      const map = L.map(containerId).setView(DEFAULT_MALANG_COORDS, 12);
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

    if (!selectedShipment) {
      map.setView(DEFAULT_MALANG_COORDS, 12);
      return;
    }

    const { pickupLat, pickupLng, dropoffLat, dropoffLng } =
      extractShipmentCoordinates(selectedShipment);

    const peternakProfile = selectedShipment.order?.peternak?.peternak_profile;
    const alamat = selectedShipment.order?.alamat_pengiriman || "";

    const pickupMarker = L.marker([pickupLat, pickupLng])
      .addTo(map)
      .bindPopup(
        `<b>Titik Penjemputan (Peternak):</b><br/>${peternakProfile?.nama_peternakan || selectedShipment.order?.peternak?.name || "Peternak"}`,
      );

    L.marker([dropoffLat, dropoffLng])
      .addTo(map)
      .bindPopup(
        `<b>Titik Pengiriman (Pembeli):</b><br/>${selectedShipment.order?.user?.name || "Pembeli"}<br/>${alamat}`,
      );

    L.polyline(
      [
        [pickupLat, pickupLng],
        [dropoffLat, dropoffLng],
      ],
      {
        color: "#2F5A28",
        weight: 4,
        opacity: 0.8,
        dashArray: "5, 10",
      },
    ).addTo(map);

    pickupMarker.openPopup();

    map.fitBounds(
      L.latLngBounds([
        [pickupLat, pickupLng],
        [dropoffLat, dropoffLng],
      ]),
      { padding: [40, 40] },
    );

    const timer = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(timer);
  }, [containerId, leafletLoaded, selectedShipment]);
}