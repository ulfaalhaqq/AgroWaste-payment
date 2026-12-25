import { CodShipment, Withdrawal } from "@/types/wallet";

// ---- Aturan bisnis penarikan (samakan dengan .env backend) ----
export const MIN_WITHDRAWAL = 20000;
export const WITHDRAWAL_COOLDOWN_HOURS = 24;
export const WITHDRAWAL_FEE = 2500;
export const COUNTED_STATUSES = ["pending", "diproses", "selesai"];
export const MAX_PROOF_BYTES = 2 * 1024 * 1024; // 2 MB

export const COD_SORT: Record<string, number> = {
  menunggu_setor: 0,
  menunggu_verifikasi: 1,
  selesai: 2,
};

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

export function withdrawalStatusInfo(status: Withdrawal["status"]) {
  switch (status) {
    case "pending":
      return { label: "MENUNGGU", cls: "bg-amber-100 text-amber-700" };
    case "diproses":
      return { label: "DIPROSES", cls: "bg-blue-100 text-blue-700" };
    case "selesai":
      return { label: "SELESAI", cls: "bg-green-100 text-green-700" };
    case "ditolak":
      return { label: "DITOLAK", cls: "bg-red-100 text-red-700" };
    default:
      return { label: status, cls: "bg-[#EAE6E1] text-courier-textsecondary" };
  }
}

export function codStatusInfo(status: string | null) {
  switch (status) {
    case "menunggu_setor":
      return { label: "MENUNGGU SETOR", cls: "bg-amber-100 text-amber-800" };
    case "menunggu_verifikasi":
      return { label: "MENUNGGU VERIFIKASI", cls: "bg-blue-100 text-blue-700" };
    case "selesai":
      return { label: "SELESAI", cls: "bg-green-100 text-green-700" };
    default:
      return {
        label: status ?? "-",
        cls: "bg-[#EAE6E1] text-courier-textsecondary",
      };
  }
}

export function deadlineInfo(deadline: string | null) {
  if (!deadline) return null;
  const diffMs = new Date(deadline).getTime() - Date.now();
  const hours = Math.max(1, Math.ceil(Math.abs(diffMs) / 3600000));
  return diffMs < 0
    ? { late: true, text: `Terlambat ${hours} jam` }
    : { late: false, text: `Sisa ${hours} jam` };
}

export function sumCodTotal(list: CodShipment[]) {
  return list.reduce((acc, s) => acc + Number(s.order?.total_price ?? 0), 0);
}