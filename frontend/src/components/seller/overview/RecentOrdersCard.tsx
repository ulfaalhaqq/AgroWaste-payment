"use client";

import React from "react";
import Link from "next/link";
import { getProductImageUrl } from "@/lib/api";
import { Order, formatRupiah, statusBadge } from "./overviewHelpers";

interface RecentOrdersCardProps {
  loading: boolean;
  orders: Order[];
}

export function RecentOrdersCard({ loading, orders }: RecentOrdersCardProps) {
  return (
    <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-seller-hairline flex flex-wrap justify-between items-center gap-2 bg-white">
        <h3 className="text-base sm:text-lg font-bold text-seller-textprimary">
          Pesanan Terbaru
        </h3>
        <Link
          href="/seller/orders"
          className="text-xs font-bold text-seller-primary uppercase tracking-wider hover:underline"
        >
          Lihat Semua Pesanan
        </Link>
      </div>

      {/* Tampilan Mobile: Card List (< md) */}
      <div className="md:hidden divide-y divide-seller-hairline bg-white">
        {loading && (
          <div className="px-4 py-8 text-center text-seller-textsecondary text-xs animate-pulse">
            Memuat pesanan...
          </div>
        )}
        {!loading && orders.length === 0 && (
          <div className="px-4 py-8 text-center text-seller-textsecondary text-xs">
            Belum ada pesanan masuk.
          </div>
        )}
        {!loading &&
          orders.map((order, index) => {
            const { label, cls } = statusBadge(order.status);
            const orderCode =
              order.order_number ?? order.id.slice(0, 8).toUpperCase();
            const productName =
              order.items?.[0]?.product?.name ??
              order.product?.name ??
              "Pesanan AgroWaste";
            const productImage =
              order.items?.[0]?.product?.image_url ??
              order.product?.image_url ??
              null;

            return (
              <Link
                key={order.id}
                href={`/seller/orders?id=${order.id}`}
                className="p-4 flex items-center justify-between gap-3 hover:bg-seller-warmbg/30 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#EAE6E1] shrink-0 overflow-hidden flex items-center justify-center border border-black/5">
                    {productImage ? (
                      <img
                        src={getProductImageUrl(productImage)}
                        alt={productName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-bold text-seller-textsecondary">
                        #{index + 1}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-seller-semgreen font-tabular">
                      #{orderCode}
                    </div>
                    <div className="font-semibold text-sm text-seller-textprimary truncate">
                      {productName}
                    </div>
                    <div className="text-xs font-bold text-seller-textprimary font-tabular mt-0.5">
                      {formatRupiah(order.total_price)}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                  >
                    {label}
                  </span>
                  <span className="text-[11px] font-bold text-seller-primary">
                    Detail &rsaquo;
                  </span>
                </div>
              </Link>
            );
          })}
      </div>

      {/* Tampilan Desktop: Table (>= md) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-[#F9F8F6] text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider border-b border-seller-hairline">
            <tr>
              <th className="pl-6 pr-3 py-4 w-16 text-center">No</th>
              <th className="px-6 py-4">ID Pesanan</th>
              <th className="px-6 py-4">Produk</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Total</th>
              <th className="px-6 py-4">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-seller-hairline bg-white">
            {loading && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center text-seller-textsecondary text-xs animate-pulse"
                >
                  Memuat pesanan...
                </td>
              </tr>
            )}
            {!loading && orders.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center text-seller-textsecondary text-xs"
                >
                  Belum ada pesanan masuk.
                </td>
              </tr>
            )}
            {!loading &&
              orders.map((order, index) => {
                const { label, cls } = statusBadge(order.status);
                const orderCode =
                  order.order_number ?? order.id.slice(0, 8).toUpperCase();
                const productName =
                  order.items?.[0]?.product?.name ??
                  order.product?.name ??
                  "Pesanan AgroWaste";
                const productImage =
                  order.items?.[0]?.product?.image_url ??
                  order.product?.image_url ??
                  null;

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-seller-warmbg/30 transition-colors"
                  >
                    <td className="pl-6 pr-3 py-4 text-xs font-bold text-seller-textsecondary font-tabular text-center">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 font-bold text-seller-textprimary">
                      #{orderCode}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#EAE6E1] shrink-0 overflow-hidden flex items-center justify-center border border-black/5">
                          {productImage ? (
                            <img
                              src={getProductImageUrl(productImage)}
                              alt={productName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-[10px] font-bold text-seller-textsecondary">
                              🌿
                            </span>
                          )}
                        </div>
                        <span className="font-semibold text-seller-textprimary">
                          {productName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                      >
                        {label}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-seller-textprimary font-tabular">
                      {formatRupiah(order.total_price)}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/seller/orders?id=${order.id}`}
                        className="text-seller-primary hover:text-seller-primary-hover"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}