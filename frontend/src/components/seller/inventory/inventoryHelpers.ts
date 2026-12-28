export const PRODUCTS_PER_PAGE = 10;

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface ProductMedia {
  id: string;
  original_url?: string;
  url?: string;
}

export interface SellerLocation {
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  lat: string | number | null;
  lng: string | number | null;
}

export interface ProfileResponse {
  success: boolean;
  data?: {
    peternak_profile?: {
      provinsi?: string | null;
      kabupaten?: string | null;
      kecamatan?: string | null;
      lat?: string | number | null;
      lng?: string | number | null;
    } | null;
  };
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string;
  unit: string;
  stock_kg: string;
  min_order_kg: string;
  jenis_ternak: string;
  kondisi: string | null;
  status: string;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  lat?: string | number | null;
  lng?: string | number | null;
  image_url?: string | null;
  image_urls?: string[];
  media?: ProductMedia[];
  category?: { id: string; name: string };
  peternak_profile?: { user_id: string; nama_peternakan: string };
}

export interface SellerOrder {
  id: string;
  status: string;
  product_id?: string;
  product?: { id: string; name: string };
  quantity_kg?: string | number;
  berat_kg?: string | number;
  items?: Array<{
    product_id?: string;
    quantity_kg?: string | number;
    product?: { id: string; name: string };
  }>;
}

export type FormMode = "add" | "edit";

export interface ProductForm {
  name: string;
  category_id: string;
  jenis_ternak: string;
  kondisi: string;
  price: string;
  stock_kg: string;
  min_order_kg: string;
  description: string;
}

export const EMPTY_FORM: ProductForm = {
  name: "",
  category_id: "",
  jenis_ternak: "sapi",
  kondisi: "",
  price: "",
  stock_kg: "",
  min_order_kg: "1",
  description: "",
};

export const EMPTY_LOCATION: SellerLocation = {
  provinsi: "",
  kabupaten: "",
  kecamatan: "",
  lat: null,
  lng: null,
};

export const JENIS_OPTIONS = ["sapi", "kambing", "ayam"];

const CATEGORY_PALETTE = [
  "bg-emerald-100 text-emerald-800 border border-emerald-200/80",
  "bg-amber-100 text-amber-800 border border-amber-200/80",
  "bg-sky-100 text-sky-800 border border-sky-200/80",
  "bg-purple-100 text-purple-800 border border-purple-200/80",
  "bg-orange-100 text-orange-800 border border-orange-200/80",
  "bg-teal-100 text-teal-800 border border-teal-200/80",
];

export function categoryBadgeClass(name?: string) {
  if (!name) {
    return "bg-[#EAE6E1] text-seller-textsecondary border border-transparent";
  }
  const normalized = name.toLowerCase();
  if (normalized.includes("padat")) {
    return "bg-amber-100 text-amber-800 border border-amber-200/80";
  }
  if (normalized.includes("cair") || normalized.includes("urin")) {
    return "bg-sky-100 text-sky-800 border border-sky-200/80";
  }
  if (normalized.includes("kompos") || normalized.includes("pupuk")) {
    return "bg-emerald-100 text-emerald-800 border border-emerald-200/80";
  }
  if (normalized.includes("biogas") || normalized.includes("energi")) {
    return "bg-purple-100 text-purple-800 border border-purple-200/80";
  }

  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CATEGORY_PALETTE[Math.abs(hash) % CATEGORY_PALETTE.length];
}

export function formatRupiah(n: string | number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n));
}

export function statusInfo(s: string) {
  switch (s) {
    case "aktif":
      return {
        label: "AKTIF",
        color: "text-seller-semgreen",
        dot: "bg-seller-semgreen",
      };
    case "pending":
    case "menunggu_review":
      return {
        label: "MENUNGGU",
        color: "text-amber-600",
        dot: "bg-amber-500",
      };
    case "ditolak":
      return {
        label: "DITOLAK",
        color: "text-seller-semred",
        dot: "bg-seller-semred",
      };
    default:
      return {
        label: s.toUpperCase(),
        color: "text-seller-textsecondary",
        dot: "bg-seller-textsecondary",
      };
  }
}

export function getGallery(p: Product): string[] {
  const fromMedia = (p.media ?? [])
    .map((m) => m.original_url || m.url || "")
    .filter(Boolean);
  if (fromMedia.length > 0) return fromMedia;
  if (p.image_urls && p.image_urls.length > 0) {
    return p.image_urls.filter(Boolean);
  }
  return p.image_url ? [p.image_url] : [];
}

export function prettyCategory(name?: string) {
  return (name ?? "—")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getEffectiveStock(p: Product, orders: SellerOrder[]): number {
  const baseStock = Number(p.stock_kg || 0);
  const confirmedOrders = orders.filter((o) =>
    ["dikonfirmasi", "dikirim", "selesai"].includes(o.status),
  );
  let orderedQty = 0;

  confirmedOrders.forEach((o) => {
    if (o.items && Array.isArray(o.items)) {
      o.items.forEach((item) => {
        if (item.product?.id === p.id || item.product_id === p.id) {
          orderedQty += Number(item.quantity_kg || 0);
        }
      });
    } else if (o.product?.id === p.id || o.product_id === p.id) {
      orderedQty += Number(o.quantity_kg || o.berat_kg || 0);
    }
  });

  return Math.max(0, baseStock - orderedQty);
}