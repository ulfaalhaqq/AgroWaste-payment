export interface Listing {
  id: string;
  title: string;
  icon: string;
  seller: string;
  sellerBadge: string;
  category: string;
  date: string;
  createdAt: string;
  price: string;
  unit: string;
  imageUrl?: string;
  description?: string;
  jenisTernak?: string;
  stockKg?: number;
  minOrderKg?: number;
  kondisi?: string;
  provinsi?: string;
  kabupaten?: string;
  nutrisi?: Record<string, string>;
}

export interface ProductApiItem {
  id: string;
  name: string;
  category?: { name?: string; slug?: string };
  jenis_ternak?: string;
  kondisi?: string;
  nutrisi?: Record<string, string>;
  stock_kg?: number | string;
  min_order_kg?: number | string;
  provinsi?: string;
  kabupaten?: string;
  kecamatan?: string;
  peternak_profile?: {
    nama_kandang?: string;
    nama_peternakan?: string;
    user?: { name?: string };
    badge?: string;
  };
  created_at: string;
  price: string | number;
  unit?: string;
  status: string;
  description?: string;
  image_url?: string;
  media?: Array<{ file_path?: string; original_url?: string }>;
}

export type SortOrder = "newest" | "oldest";

export type PendingAction =
  | { type: "approve"; listing: Listing }
  | { type: "reject"; listing: Listing }
  | null;

export const REJECTION_REASONS = [
  "Foto produk kurang jelas",
  "Harga tidak wajar untuk pasaran",
  "Kategori tidak sesuai",
  "Deskripsi tidak lengkap",
  "Lainnya",
];

export function mapProductToListing(p: ProductApiItem): Listing {
  let catName = "Kotoran Padat";
  const slug = (p.category?.slug || "").toLowerCase();
  const catRaw = (p.category?.name || "").toLowerCase();

  if (slug.includes("cair") || catRaw.includes("cair")) {
    catName = "Limbah Cair";
  } else if (slug.includes("olahan") || catRaw.includes("olahan")) {
    catName = "Limbah Olahan";
  } else if (
    slug.includes("padat") ||
    catRaw.includes("padat") ||
    catRaw.includes("kotoran")
  ) {
    catName = "Kotoran Padat";
  }

  const sellerName =
    p.peternak_profile?.nama_kandang ||
    p.peternak_profile?.user?.name ||
    p.peternak_profile?.nama_peternakan ||
    "Peternakan Maju";

  let imageUrl = p.image_url || undefined;
  if (!imageUrl && p.media && p.media.length > 0) {
    const rawPath = p.media[0].original_url || p.media[0].file_path;
    if (rawPath) {
      imageUrl = rawPath.startsWith("http")
        ? rawPath
        : `http://localhost:8000/storage/${rawPath}`;
    }
  }

  const rawJenis = p.jenis_ternak || "";
  const formatJenis = rawJenis
    ? rawJenis.charAt(0).toUpperCase() + rawJenis.slice(1)
    : undefined;

  return {
    id: p.id,
    title: p.name,
    icon: catName === "Limbah Cair" ? "liquid" : "organic",
    seller: sellerName,
    sellerBadge: p.peternak_profile?.badge?.toUpperCase() || "PETERNAK",
    category: catName,
    date: new Date(p.created_at).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    createdAt: p.created_at,
    price: Number(p.price).toLocaleString("id-ID"),
    unit: p.unit ?? "kg",
    imageUrl,
    description: p.description || "Tidak ada deskripsi tambahan.",
    jenisTernak: formatJenis,
    stockKg: p.stock_kg ? Number(p.stock_kg) : undefined,
    minOrderKg: p.min_order_kg ? Number(p.min_order_kg) : undefined,
    kondisi: p.kondisi || undefined,
    provinsi: p.provinsi || undefined,
    kabupaten: p.kabupaten || undefined,
    nutrisi: p.nutrisi || undefined,
  };
}

export function sellerBadgeClass(badge: string) {
  if (badge.includes("VERIFIED")) return "text-green-600 bg-green-50";
  if (badge.includes("ELITE")) return "text-purple-600 bg-purple-50";
  return "text-admin-textsecondary bg-admin-warmbg";
}