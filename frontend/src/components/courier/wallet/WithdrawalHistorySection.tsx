"use client";

import React from "react";
import { Withdrawal } from "@/types/wallet";
import {
  formatDate,
  formatRupiah,
  MIN_WITHDRAWAL,
  WITHDRAWAL_COOLDOWN_HOURS,
  WITHDRAWAL_FEE,
  withdrawalStatusInfo,
} from "@/utils/walletHelpers";

interface WithdrawalHistorySectionProps {
  loading: boolean;
  withdrawals: Withdrawal[];
}

export function WithdrawalHistorySection({
  loading,
  withdrawals,
}: WithdrawalHistorySectionProps) {
  const rules = [
    { label: "Minimal penarikan", value: formatRupiah(MIN_WITHDRAWAL) },
    { label: "Penarikan pertama tiap bulan", value: "Gratis" },
    { label: "Biaya penarikan berikutnya", value: formatRupiah(WITHDRAWAL_FEE) },
    { label: "Jeda antar penarikan", value: `${WITHDRAWAL_COOLDOWN_HOURS} jam` },
  ];

  return (
    <div className="lg:col-span-5 space-y-6">
      {/* Aturan penarikan */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-courier-hairline">
          <h3 className="text-base font-bold text-courier-textprimary">
            Aturan Penarikan
          </h3>
        </div>
        <div className="divide-y divide-courier-hairline">
          {rules.map((r) => (
            <div
              key={r.label}
              className="px-5 py-3 flex items-center justify-between gap-3 text-sm"
            >
              <span className="text-courier-textsecondary">{r.label}</span>
              <span className="font-bold text-courier-textprimary">
                {r.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Riwayat penarikan */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-courier-hairline flex items-center justify-between">
          <h3 className="text-base font-bold text-courier-textprimary">
            Riwayat Penarikan
          </h3>
          <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider">
            {withdrawals.length} transaksi
          </span>
        </div>

        <div className="max-h-[420px] overflow-y-auto divide-y divide-courier-hairline">
          {loading && (
            <div className="px-5 py-8 text-center text-xs text-courier-textsecondary animate-pulse">
              Memuat riwayat...
            </div>
          )}

          {!loading && withdrawals.length === 0 && (
            <div className="px-5 py-8 text-center">
              <p className="text-sm font-bold text-courier-textprimary">
                Belum ada penarikan
              </p>
              <p className="text-xs text-courier-textsecondary mt-1">
                Saldo yang sudah masuk bisa ditarik kapan saja lewat tombol
                Tarik Saldo.
              </p>
            </div>
          )}

          {!loading &&
            withdrawals.map((w) => {
              const { label, cls } = withdrawalStatusInfo(w.status);
              return (
                <div
                  key={w.id}
                  className="px-5 py-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] text-courier-textsecondary">
                      {formatDate(w.created_at)}
                    </div>
                    <div className="font-bold text-courier-textprimary">
                      {formatRupiah(w.amount)}
                    </div>
                    <div className="text-[11px] text-courier-textsecondary">
                      Diterima {formatRupiah(w.net_amount)}
                      {Number(w.fee) > 0
                        ? ` · biaya ${formatRupiah(w.fee)}`
                        : ""}
                    </div>
                    <div className="text-[11px] text-courier-textsecondary truncate">
                      {w.bank_name} · {w.bank_account_number} a.n.{" "}
                      {w.bank_account_name}
                    </div>
                    {w.status === "ditolak" && w.admin_note && (
                      <p className="text-[11px] text-red-600 mt-1">
                        {w.admin_note}
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider shrink-0 ${cls}`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}