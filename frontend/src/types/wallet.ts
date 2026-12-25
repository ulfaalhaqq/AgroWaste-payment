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
  proof_path?: string | null;
  transfer_proof_path?: string | null;
  created_at: string;
}

export interface WalletData {
  balance: number;
  withdrawals: Withdrawal[];
}

export interface CodShipment {
  id: string;
  status: string;
  cod_deposit_status: string | null;
  cod_proof_path: string | null;
  cod_deadline: string | null;
  cod_warned_at: string | null;
  order?: {
    id: string;
    order_number: string | null;
    total_price: string | number;
    user?: { name: string };
  };
}

export interface AdminBank {
  bank_name?: string;
  account_number?: string;
  account_name?: string;
}