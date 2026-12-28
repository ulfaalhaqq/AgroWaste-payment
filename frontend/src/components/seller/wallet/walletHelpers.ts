export interface Withdrawal {
  id: string;
  amount: string | number;
  fee: string | number;
  net_amount: string | number;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  status: "pending" | "diproses" | "selesai" | "ditolak";
  admin_note: string | null;
  transfer_proof_path?: string | null;
  transfer_proof_url?: string | null;
  processed_at?: string | null;
  created_at: string;
}

export interface WalletData {
  balance: number;
  withdrawals: Withdrawal[];
}

export const MIN_WITHDRAWAL = 20000;
export const WITHDRAWAL_COOLDOWN_HOURS = 24;
export const WITHDRAWAL_FEE = 2500;
export const COUNTED_STATUSES = ["pending", "diproses", "selesai"];

export const STATUS_FILTER_OPTIONS: Array<{
  value: "" | Withdrawal["status"];
  label: string;
}> = [
  { value: "", label: "Semua Status" },
  { value: "pending", label: "Menunggu" },
  { value: "diproses", label: "Diproses" },
  { value: "selesai", label: "Selesai" },
  { value: "ditolak", label: "Ditolak" },
];

export const WITHDRAWAL_RULES = [
  { label: "Minimal penarikan", value: "Rp 20.000" },
  { label: "Penarikan pertama tiap bulan", value: "Gratis" },
  { label: "Biaya penarikan berikutnya", value: "Rp 2.500" },
  { label: "Jeda antar penarikan", value: "24 jam" },
];

export const WITHDRAWAL_STEPS = [
  {
    title: "Ajukan penarikan",
    desc: "Saldo langsung dikurangi sebesar nominal yang diajukan.",
  },
  {
    title: "Admin memproses",
    desc: "Admin memeriksa dan mentransfer manual ke rekening Anda, maksimal 1x24 jam.",
  },
  {
    title: "Selesai atau ditolak",
    desc: "Status berubah jadi Selesai. Jika ditolak, saldo dikembalikan penuh.",
  },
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

export function withdrawalStatusInfo(status: Withdrawal["status"]) {
  switch (status) {
    case "pending":
      return { label: "MENUNGGU", cls: "bg-amber-100 text-amber-700" };
    case "diproses":
      return { label: "DIPROSES", cls: "bg-blue-100 text-blue-700" };
    case "selesai":
      return {
        label: "SELESAI",
        cls: "bg-seller-primary-light text-seller-semgreen",
      };
    case "ditolak":
      return { label: "DITOLAK", cls: "bg-red-100 text-red-700" };
    default:
      return { label: status, cls: "bg-[#EAE6E1] text-seller-textsecondary" };
  }
}