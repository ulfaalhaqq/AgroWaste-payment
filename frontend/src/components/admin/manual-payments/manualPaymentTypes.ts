export interface ProofItem {
  image_path?: string | null;
  created_at?: string | null;
}

export interface ManualOrder {
  id: string;
  order_number?: string | null;
  total_price: string | number;
  status: string;
  metode_pembayaran?: string | null;
  created_at: string;
  user?: { name?: string; phone?: string | null } | null;
  peternak?: { name?: string } | null;
  payment?: {
    id?: string;
    status?: string;
    // relasi proof bisa berupa satu objek atau daftar; keduanya ditangani
    proof?: ProofItem | ProofItem[] | null;
  } | null;
}

export interface AdminBank {
  bank_name?: string;
  account_number?: string;
  account_name?: string;
}

export type PaymentStatusFilter =
  | "ALL"
  | "perlu_dicek"
  | "belum_ada_bukti"
  | "sudah_dikonfirmasi";

export type SortOrder = "newest" | "oldest";

export function formatRupiah(n: string | number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n) || 0);
}

export function formatDateTime(d?: string | null): string {
  if (!d) return "-";
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(d)) + " WIB"
  );
}

export function getProof(o: ManualOrder): ProofItem | null {
  const raw = o.payment?.proof;
  if (Array.isArray(raw)) return raw[raw.length - 1] ?? null;
  return raw ?? null;
}

export const hasProof = (o: ManualOrder): boolean =>
  Boolean(getProof(o)?.image_path);

export const isWaiting = (o: ManualOrder): boolean =>
  o.status === "menunggu_pembayaran";

export function getPaymentCategory(
  o: ManualOrder,
): Exclude<PaymentStatusFilter, "ALL"> {
  if (!isWaiting(o)) return "sudah_dikonfirmasi";
  return hasProof(o) ? "perlu_dicek" : "belum_ada_bukti";
}

export function orderStatusInfo(o: ManualOrder) {
  if (isWaiting(o)) {
    return hasProof(o)
      ? {
          label: "Perlu Dicek",
          cls: "bg-blue-50 text-blue-700 border border-blue-200",
          dot: "bg-blue-500",
        }
      : {
          label: "Belum Ada Bukti",
          cls: "bg-amber-50 text-amber-700 border border-amber-200",
          dot: "bg-amber-500",
        };
  }
  switch (o.status) {
    case "menunggu_konfirmasi":
      return {
        label: "Menunggu Peternak",
        cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "dikonfirmasi":
      return {
        label: "Diproses",
        cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "dikirim":
      return {
        label: "Dikirim",
        cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "selesai":
      return {
        label: "Selesai",
        cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "ditolak":
      return {
        label: "Ditolak Peternak",
        cls: "bg-red-50 text-red-700 border border-red-200",
        dot: "bg-red-500",
      };
    default:
      return {
        label: o.status,
        cls: "bg-gray-100 text-gray-600 border border-gray-200",
        dot: "bg-gray-400",
      };
  }
}