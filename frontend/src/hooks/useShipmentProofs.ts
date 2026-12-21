"use client";

import { useEffect, useState } from "react";
import { ProofItem } from "@/types/shipment";

const STORAGE_KEY = "agrowaste_shipment_proofs";

const DEFAULT_PROOF: ProofItem = {
  isOngkirPaid: false,
  fotoPickup: null,
  fotoDelivery: null,
};

export function useShipmentProofs() {
  const [proofDataMap, setProofDataMap] = useState<Record<string, ProofItem>>(
    {},
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setProofDataMap(JSON.parse(saved));
    } catch (e) {
      console.error("Gagal memuat bukti pengiriman dari penyimpanan.", e);
    }
  }, []);

  const updateProofData = (id: string, updates: Partial<ProofItem>) => {
    setProofDataMap((prev) => {
      const current = prev[id] || DEFAULT_PROOF;
      const next = { ...prev, [id]: { ...current, ...updates } };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (e) {
        console.error("Gagal menyimpan bukti pengiriman ke penyimpanan.", e);
      }
      return next;
    });
  };

  const getProofByKey = (key: string): ProofItem =>
    proofDataMap[key] || DEFAULT_PROOF;

  return { getProofByKey, updateProofData };
}