"use client";

import React from "react";
import { Upload } from "lucide-react";
import { getProductImageUrl } from "@/lib/api";
import { AdminBank, CodShipment } from "@/types/wallet";
import {
  codStatusInfo,
  deadlineInfo,
  formatDate,
  formatRupiah,
} from "@/utils/walletHelpers";

interface CodDepositSectionProps {
  loading: boolean;
  codShipments: CodShipment[];
  waitingCount: number;
  warnedCount: number;
  adminBank: AdminBank | null;
  depositNotice: string | null;
  onDismissNotice: () => void;
  onOpenDeposit: (shipment: CodShipment) => void;
}

export function CodDepositSection({
  loading,
  codShipments,
  waitingCount,
  warnedCount,
  adminBank,
  depositNotice,
  onDismissNotice,
  onOpenDeposit,
}: CodDepositSectionProps) {
  return (
    <div className="lg:col-span-7 bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden">
      <div className="p-5 border-b border-courier-hairline flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-courier-textprimary">
            Setoran Uang COD
          </h3>
          <p className="text-xs text-courier-textsecondary mt-0.5">
            Uang tunai dari pembeli COD wajib disetor ke rekening admin maksimal
            1 hari setelah pembeli mengonfirmasi pesanan diterima.
          </p>
        </div>
        {waitingCount > 0 && (
          <span className="px-2.5 py-1 rounded-full bg-amber-500 text-white text-[10px] font-bold shrink-0">
            {waitingCount} perlu setor
          </span>
        )}
      </div>

      <div className="p-5 space-y-4">
        {depositNotice && (
          <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-xs text-green-800 font-semibold flex justify-between gap-3">
            <span>{depositNotice}</span>
            <button type="button" onClick={onDismissNotice} className="font-bold">
              ✕
            </button>
          </div>
        )}

        {warnedCount > 0 && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 font-semibold">
            Admin sudah mengirim peringatan untuk {warnedCount} setoran yang
            terlambat. Segera setor, atau akun Anda dapat disuspend.
          </div>
        )}

        {adminBank && (
          <div className="rounded-xl bg-courier-warmbg/60 border border-courier-hairline px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider">
              Rekening Tujuan Setoran (Admin)
            </span>
            <span className="text-sm font-bold text-courier-textprimary sm:text-right">
              {adminBank.bank_name} · {adminBank.account_number}
              <span className="block text-xs font-normal text-courier-textsecondary">
                a.n. {adminBank.account_name}
              </span>
            </span>
          </div>
        )}

        {loading && (
          <div className="py-8 text-center text-xs text-courier-textsecondary animate-pulse">
            Memuat data setoran...
          </div>
        )}

        {!loading && codShipments.length === 0 && (
          <div className="rounded-xl border-2 border-dashed border-courier-hairline px-6 py-8 text-center">
            <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-courier-warmbg text-courier-primary flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-courier-textprimary">
              Belum ada setoran COD
            </p>
            <p className="text-xs text-courier-textsecondary mt-1 leading-relaxed">
              Tugas setor muncul setelah pembeli mengonfirmasi pesanan COD yang
              Anda antar.
            </p>
          </div>
        )}

        {!loading &&
          codShipments.map((s) => {
            const { label, cls } = codStatusInfo(s.cod_deposit_status);
            const dl =
              s.cod_deposit_status === "menunggu_setor"
                ? deadlineInfo(s.cod_deadline)
                : null;
            const orderNo =
              s.order?.order_number ?? s.id.slice(0, 8).toUpperCase();

            return (
              <div
                key={s.id}
                className="border border-courier-hairline rounded-xl p-4 bg-white grid grid-cols-1 sm:grid-cols-12 gap-4 sm:items-center"
              >
                <div className="sm:col-span-4 min-w-0">
                  <div className="font-bold text-courier-textprimary truncate">
                    #{orderNo}
                  </div>
                  <div className="text-xs text-courier-textsecondary truncate">
                    Pembeli: {s.order?.user?.name ?? "-"}
                  </div>
                  <span
                    className={`inline-block mt-2 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                  >
                    {label}
                  </span>
                </div>

                <div className="sm:col-span-4">
                  <span className="block text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider">
                    Nominal Disetor
                  </span>
                  <span className="text-lg font-bold text-courier-textprimary">
                    {formatRupiah(s.order?.total_price ?? 0)}
                  </span>
                  {dl && (
                    <span
                      className={`block text-[11px] font-bold ${dl.late ? "text-red-600" : "text-amber-700"}`}
                    >
                      {dl.text}
                      {s.cod_deadline ? ` · ${formatDate(s.cod_deadline)}` : ""}
                    </span>
                  )}
                </div>

                <div className="sm:col-span-4 flex flex-col gap-2 sm:items-end">
                  {s.cod_deposit_status === "menunggu_setor" && (
                    <button
                      type="button"
                      onClick={() => onOpenDeposit(s)}
                      className="w-full sm:w-auto px-4 py-2 bg-courier-primary hover:bg-green-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Unggah Bukti
                    </button>
                  )}
                  {s.cod_deposit_status === "menunggu_verifikasi" && (
                    <span className="text-[11px] text-courier-textsecondary sm:text-right">
                      Menunggu admin memeriksa bukti.
                    </span>
                  )}
                  {s.cod_proof_path && (
                    <a
                      href={getProductImageUrl(s.cod_proof_path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-courier-primary hover:underline"
                    >
                      Lihat bukti
                    </a>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}