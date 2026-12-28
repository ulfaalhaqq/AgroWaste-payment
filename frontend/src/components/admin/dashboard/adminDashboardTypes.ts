export type TimeRange = "7d" | "1m" | "1y";

export interface Activity {
  id: string;
  type: "product" | "order";
  title: string;
  user: string;
  description: string;
  created_at: string;
}

export interface Stats {
  total_users: number;
  total_peternak: number;
  total_pembeli: number;
  total_produk_aktif: number;
  total_transaksi: number;
  total_limbah_kg: number;
  total_co2_saved: number;
  total_pendapatan: number;
  chart_data: { date: string; total: number }[];
  recent_activities?: Activity[];
  // Field opsional jika nanti endpoint /admin/dashboard mengirim angka pending langsung
  pending_listings?: number;
  pending_manual_transfers?: number;
  pending_cod_deposits?: number;
  pending_withdrawals?: number;
}

export function formatRupiah(n: string | number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n));
}