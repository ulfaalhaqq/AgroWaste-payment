"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { AdminBank } from "./manualPaymentTypes";

interface ManualPaymentSidebarProps {
  adminBank: AdminBank | null;
  loading: boolean;
}

export function ManualPaymentSidebar({
  adminBank,
  loading,
}: ManualPaymentSidebarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!adminBank?.account_number) return;
    navigator.clipboard.writeText(adminBank.account_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const steps = [
    {
      no: 1,
      title: "Lihat bukti transfer",
      desc: "Klik tombol Lihat Bukti untuk membuka foto dalam ukuran penuh.",
    },
    {
      no: 2,
      title: "Cocokkan dengan mutasi rekening",
      desc: "Pastikan ada dana masuk sesuai nominal pesanan ke rekening admin.",
    },
    {
      no: 3,
      title: "Konfirmasi pembayaran",
      desc: "Pesanan pindah ke Menunggu Peternak, dan peternak baru bisa menerima atau menolak.",
    },
    {
      no: 4,
      title: "Bukti tidak sesuai?",
      desc: "Cukup jangan dikonfirmasi. Pesanan tetap menunggu pembayaran.",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl p-5">
        <h3 className="text-sm font-bold text-admin-textprimary mb-3">
          Rekening Tujuan Transfer
        </h3>
        {adminBank ? (
          <div className="p-3.5 rounded-xl bg-[#F9F8F6] border border-admin-hairline flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-admin-textsecondary uppercase">
                {adminBank.bank_name}
              </p>
              <p className="text-base font-bold text-admin-textprimary font-tabular tracking-wide">
                {adminBank.account_number}
              </p>
              <p className="text-[11px] text-admin-textsecondary truncate">
                a.n. {adminBank.account_name}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-admin-warmbg border border-admin-hairline rounded-lg text-[11px] font-bold text-admin-textprimary cursor-pointer transition-colors shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Salin
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-[#F9F8F6] border border-admin-hairline text-xs text-admin-textsecondary">
            {loading ? "Memuat..." : "Data rekening tidak tersedia."}
          </div>
        )}
      </div>

      <div className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl p-5">
        <h3 className="text-sm font-bold text-admin-textprimary mb-4">
          Cara Memeriksa
        </h3>
        <div className="space-y-3.5">
          {steps.map((step) => (
            <div key={step.no} className="flex items-start gap-3">
              <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                {step.no}
              </span>
              <div>
                <p className="text-xs font-bold text-admin-textprimary">
                  {step.title}
                </p>
                <p className="text-[11px] text-admin-textsecondary leading-relaxed mt-0.5">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}