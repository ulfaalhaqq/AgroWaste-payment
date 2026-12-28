"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Stats } from "./adminDashboardTypes";

interface AdminActionQueueCardProps {
  stats: Stats | null;
  loading: boolean;
}

export function AdminActionQueueCard({
  stats,
  loading,
}: AdminActionQueueCardProps) {
  const [pendingListings, setPendingListings] = useState<number>(0);
  const [pendingWithdrawals, setPendingWithdrawals] = useState<number>(0);
  const [queueLoading, setQueueLoading] = useState<boolean>(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/admin/products")
        .then((res) => (res.ok ? res.json() : { data: [] }))
        .then((json) => {
          const all = Array.isArray(json.data) ? json.data : [];
          return all.filter(
            (p: { status: string }) => p.status === "menunggu_review",
          ).length;
        })
        .catch(() => 0),
      apiFetch("/admin/withdrawals")
        .then((res) => (res.ok ? res.json() : { data: [] }))
        .then((json) => {
          const all = Array.isArray(json.data) ? json.data : [];
          return all.filter((w: { status: string }) => w.status === "pending")
            .length;
        })
        .catch(() => 0),
    ])
      .then(([listingsCount, withdrawalsCount]) => {
        setPendingListings(listingsCount);
        setPendingWithdrawals(withdrawalsCount);
      })
      .finally(() => setQueueLoading(false));
  }, []);

  const isLoading = loading || queueLoading;

  const actions = [
    {
      label: "Persetujuan Listing",
      desc: "Produk baru dari peternak",
      href: "/admin/listings",
      count: pendingListings,
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    },
    {
      label: "Transfer Manual",
      desc: "Verifikasi bukti pembayaran",
      href: "/admin/manual-payments",
      count: stats?.pending_manual_transfers ?? 0,
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      label: "Setoran COD",
      desc: "Konfirmasi setoran kurir",
      href: "/admin/cod-deposits",
      count: stats?.pending_cod_deposits ?? 0,
      icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z",
    },
    {
      label: "Penarikan Saldo",
      desc: "Permintaan tarik dana seller/kurir",
      href: "/admin/withdrawals",
      count: pendingWithdrawals,
      icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
    },
  ];

  const totalPending = actions.reduce((sum, a) => sum + a.count, 0);

  return (
    <div className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl p-6 flex flex-col justify-between group transition-colors hover:border-admin-primary/20">
      <div>
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="text-lg font-bold text-admin-textprimary">
              Perlu Tindakan Admin
            </h3>
            <p className="text-xs text-admin-textsecondary mt-0.5">
              Akses cepat ke antrean verifikasi.
            </p>
          </div>
          {!isLoading && totalPending > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
              {totalPending} antrean
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {actions.map((item) => {
            const hasPending = item.count > 0;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-admin-hairline hover:border-admin-primary/30 hover:bg-admin-primary-light/50 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-admin-primary-light text-admin-primary flex items-center justify-center shrink-0">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d={item.icon}
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-admin-textprimary truncate">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-admin-textsecondary truncate">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold font-tabular shrink-0 ${
                    isLoading
                      ? "bg-gray-100 text-gray-400"
                      : hasPending
                        ? "bg-admin-primary text-white"
                        : "bg-green-50 text-admin-semgreen"
                  }`}
                >
                  {isLoading ? "..." : hasPending ? item.count : "0"}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Ringkasan Cepat Operasional */}
      <div className="mt-6 p-4 bg-admin-primary-light border border-admin-primary/20 rounded-xl flex gap-3 items-start">
        <svg
          className="w-5 h-5 text-admin-primary shrink-0 mt-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <div className="text-xs text-admin-textsecondary leading-relaxed">
          <span className="font-bold text-admin-primary block mb-0.5">
            Status Antrean
          </span>
          {isLoading
            ? "Memeriksa antrean terbaru..."
            : totalPending > 0
              ? `Terdapat ${totalPending} item menunggu pemeriksaan. Klik menu di atas untuk memproses.`
              : "Tidak ada antrean yang tertunda. Semua operasional terpantau aman."}
        </div>
      </div>
    </div>
  );
}