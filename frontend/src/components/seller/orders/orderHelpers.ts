export const ORDERS_PER_PAGE = 10;

export interface OrderItem {
  quantity_kg: string | number;
  price_per_kg: string | number;
  product?: { id: string; name: string; image_url?: string | null };
}

export interface Order {
  id: string;
  order_number?: string;
  total_price: string | number;
  subtotal_produk?: string | number;
  ongkir?: string | number;
  status: string;
  metode_pengiriman?: string;
  metode_pembayaran?: string;
  alamat_pengiriman?: string;
  rejection_reason?: string | null;
  created_at: string;
  items?: OrderItem[];
  product?: { id: string; name: string; image_url?: string | null };
  payment?: { status: string; proof?: { image_path: string } };
}

export const TAB_MAP: Record<string, string[]> = {
  Semua: [],
  "Menunggu Pembayaran": ["menunggu_pembayaran"],
  "Menunggu Konfirmasi": ["menunggu_konfirmasi"],
  Dikonfirmasi: ["dikonfirmasi"],
  Dikirim: ["dikirim", "dalam_pengiriman"],
  Selesai: ["selesai"],
  Ditolak: ["ditolak"],
  Dibatalkan: ["dibatalkan"],
};

export const STATUS_FILTER_OPTIONS = [
  { value: "Semua", label: "Semua Status" },
  { value: "Menunggu Pembayaran", label: "Menunggu Pembayaran" },
  { value: "Menunggu Konfirmasi", label: "Menunggu Konfirmasi" },
  { value: "Dikonfirmasi", label: "Dikonfirmasi" },
  { value: "Dikirim", label: "Dikirim" },
  { value: "Selesai", label: "Selesai" },
  { value: "Ditolak", label: "Ditolak" },
  { value: "Dibatalkan", label: "Dibatalkan" },
];

export const PAYMENT_FILTER_OPTIONS = [
  { value: "", label: "Semua Pembayaran" },
  { value: "manual", label: "Transfer Manual" },
  { value: "midtrans", label: "QRIS (Midtrans)" },
  { value: "wallet", label: "Dompet Internal" },
  { value: "cod", label: "COD (Bayar di Tempat)" },
];

export function formatRupiah(n: string | number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n));
}

export function formatDate(d: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(d));
}

export function canSellerProcessOrder(order: Order): boolean {
  if (order.status === "menunggu_konfirmasi") return true;
  if (order.status === "menunggu_pembayaran") {
    // Hanya COD yang boleh langsung diproses penjual saat menunggu_pembayaran.
    // Transfer manual wajib menunggu verifikasi Admin (status berubah ke menunggu_konfirmasi).
    return order.metode_pembayaran === "cod";
  }
  return false;
}

export function statusBadge(status: string): {
  label: string;
  secondLine?: string;
  cls: string;
} {
  switch (status) {
    case "menunggu_pembayaran":
      return {
        label: "Menunggu",
        secondLine: "Pembayaran",
        cls: "bg-orange-100 text-orange-700",
      };
    case "menunggu_konfirmasi":
      return {
        label: "Menunggu",
        secondLine: "Konfirmasi",
        cls: "bg-amber-100 text-amber-800",
      };
    case "dikonfirmasi":
      return {
        label: "Dikonfirmasi",
        cls: "bg-sky-100 text-sky-700",
      };
    case "dikirim":
    case "dalam_pengiriman":
      return {
        label: "Dikirim",
        cls: "bg-purple-100 text-purple-700",
      };
    case "selesai":
      return {
        label: "Selesai",
        cls: "bg-emerald-100 text-emerald-700",
      };
    case "ditolak":
      return {
        label: "Ditolak",
        cls: "bg-red-100 text-red-700",
      };
    case "dibatalkan":
      return {
        label: "Dibatalkan",
        cls: "bg-stone-200 text-stone-700",
      };
    default:
      return {
        label: status,
        cls: "bg-[#EAE6E1] text-seller-textsecondary",
      };
  }
}

export function paymentMethodLabel(metode?: string) {
  switch (metode) {
    case "cod":
      return "COD (Bayar di Tempat)";
    case "midtrans":
      return "QRIS (Midtrans)";
    case "manual":
      return "Transfer Manual";
    case "wallet":
      return "Dompet Internal";
    default:
      return metode ?? "—";
  }
}

export function getOngkirPaymentInfo(order: Order) {
  const isCod = order.metode_pembayaran === "cod";

  let proof: {
    isOngkirPaid?: boolean;
    fotoPickup?: string;
    fotoDelivery?: string;
  } | null = null;
  try {
    const saved = localStorage.getItem("agrowaste_shipment_proofs");
    if (saved) {
      const parsed = JSON.parse(saved);
      proof = parsed[order.id] || null;
    }
  } catch {
    proof = null;
  }

  const isOngkirPaid = isCod ? (proof?.isOngkirPaid ?? false) : true;

  const label = isOngkirPaid
    ? isCod
      ? "LUNAS (DITERIMA KURIR)"
      : "LUNAS (DIBAYAR SAAT CHECKOUT)"
    : "BELUM DIBAYAR (COD)";

  return {
    isCod,
    isOngkirPaid,
    label,
    fotoPickup: proof?.fotoPickup,
    fotoDelivery: proof?.fotoDelivery,
  };
}