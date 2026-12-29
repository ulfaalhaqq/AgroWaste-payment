export interface Courier {
  id: string;
  company_name: string;
  vehicle_plate: string;
  lat?: number | string | null;
  lng?: number | string | null;
  kecamatan?: string | null;
  kabupaten?: string | null;
  provinsi?: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    avatar_url?: string | null;
  };
}

export interface OrderItem {
  id: string;
  product_id: string;
  quantity_kg: number;
  price_per_kg: string;
  product?: {
    id: string;
    name: string;
  };
}

export interface Order {
  id: string;
  order_number: string;
  created_at: string;
  updated_at: string;
  status: string;
  total_price: number;
  quantity_kg: number;
  metode_pengiriman: string;
  alamat_pengiriman: string;
  user?: {
    id: string;
    name: string;
  };
  peternak?: {
    id: string;
    name: string;
    peternak_profile?: {
      nama_peternakan: string;
      kabupaten: string;
      lat?: number | string | null;
      lng?: number | string | null;
    };
  };
  items?: OrderItem[];
}

export interface Shipment {
  id: string;
  order_id: string;
  logistik_profile_id: string;
  status: string;
  tracking_notes?: string;
  logistik_profile?: Courier;
}

export type StatusFilter =
  | "ALL"
  | "menunggu_pembayaran"
  | "dikonfirmasi"
  | "dikirim"
  | "terlambat"
  | "selesai"
  | "masalah";

export type CourierAssignFilter = "ALL" | "assigned" | "unassigned";
export type SortOrder = "newest" | "oldest";

export function calculateDistanceKm(
  lat1?: number | string | null,
  lng1?: number | string | null,
  lat2?: number | string | null,
  lng2?: number | string | null,
): number | null {
  if (!lat1 || !lng1 || !lat2 || !lng2) return null;
  const nLat1 = Number(lat1);
  const nLng1 = Number(lng1);
  const nLat2 = Number(lat2);
  const nLng2 = Number(lng2);
  if (isNaN(nLat1) || isNaN(nLng1) || isNaN(nLat2) || isNaN(nLng2)) return null;

  const R = 6371;
  const dLat = ((nLat2 - nLat1) * Math.PI) / 180;
  const dLng = ((nLng2 - nLng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((nLat1 * Math.PI) / 180) *
      Math.cos((nLat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function getOrderStatusBadge(status: string) {
  switch (status) {
    case "menunggu_pembayaran":
      return {
        text: "Menunggu Pembayaran",
        cls: "bg-admin-semamber/10 text-admin-semamber",
        dot: "bg-admin-semamber",
      };
    case "dikonfirmasi":
      return {
        text: "Dikonfirmasi",
        cls: "bg-admin-semamber/10 text-admin-semamber",
        dot: "bg-admin-semamber",
      };
    case "dikirim":
      return {
        text: "Sedang Dikirim",
        cls: "bg-blue-50 text-blue-600",
        dot: "bg-blue-500",
      };
    case "selesai":
      return {
        text: "Terkirim",
        cls: "bg-admin-semgreen/10 text-admin-semgreen",
        dot: "bg-admin-semgreen",
      };
    case "ditolak":
    case "dibatalkan":
      return {
        text: "Dibatalkan",
        cls: "bg-admin-semred/10 text-admin-semred",
        dot: "bg-admin-semred",
      };
    default:
      return {
        text: "Menunggu",
        cls: "bg-admin-semamber/10 text-admin-semamber",
        dot: "bg-admin-semamber",
      };
  }
}