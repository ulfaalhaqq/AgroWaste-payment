"use client";

import React from "react";
import { AlertTriangle, PackageX } from "lucide-react";
import { Product } from "./inventoryHelpers";

interface InventoryStatsCardsProps {
  loading: boolean;
  totalProducts: number;
  totalStock: number;
  activeCount: number;
  outOfStockProducts: Product[];
  onRestockFirst: (product: Product) => void;
}

export function InventoryStatsCards({
  loading,
  totalProducts,
  totalStock,
  activeCount,
  outOfStockProducts,
  onRestockFirst,
}: InventoryStatsCardsProps) {
  const outOfStockCount = outOfStockProducts.length;

  return (
    <div className="space-y-4">
      {/* 4 Card KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-seller-surfacewhite border border-seller-hairline p-5 rounded-2xl">
          <div className="text-seller-primary mb-4">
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
                d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
              />
            </svg>
          </div>
          <span className="text-[10px] font-bold text-seller-textsecondary block mb-1">
            Total Produk
          </span>
          <h3 className="text-xl font-bold text-seller-textprimary font-tabular">
            {loading ? "..." : `${totalProducts} Produk`}
          </h3>
        </div>

        <div className="bg-seller-surfacewhite border border-seller-hairline p-5 rounded-2xl">
          <div className="text-amber-600 mb-4">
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
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
              />
            </svg>
          </div>
          <span className="text-[10px] font-bold text-seller-textsecondary block mb-1">
            Stok Tersedia
          </span>
          <h3 className="text-xl font-bold text-seller-textprimary font-tabular">
            {loading ? "..." : `${totalStock.toLocaleString("id-ID")} kg`}
          </h3>
        </div>

        {/* Pengganti Nilai Inventaris -> Total Produk Stok Kosong */}
        <div
          className={`border p-5 rounded-2xl transition-colors ${
            !loading && outOfStockCount > 0
              ? "bg-red-50 border-red-200"
              : "bg-seller-surfacewhite border-seller-hairline"
          }`}
        >
          <div
            className={`mb-4 ${
              !loading && outOfStockCount > 0
                ? "text-red-600"
                : "text-seller-textsecondary"
            }`}
          >
            <PackageX className="w-5 h-5" />
          </div>
          <span
            className={`text-[10px] font-bold block mb-1 ${
              !loading && outOfStockCount > 0
                ? "text-red-700"
                : "text-seller-textsecondary"
            }`}
          >
            Produk Stok Kosong
          </span>
          <h3
            className={`text-xl font-bold font-tabular ${
              !loading && outOfStockCount > 0
                ? "text-red-700"
                : "text-seller-textprimary"
            }`}
          >
            {loading ? "..." : `${outOfStockCount} Produk`}
          </h3>
        </div>

        <div className="bg-seller-primary p-5 rounded-2xl text-white shadow-lg shadow-seller-primary/20">
          <div className="text-white mb-4">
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
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <span className="text-[10px] font-bold text-white/90 block mb-1">
            Produk Aktif
          </span>
          <h3 className="text-xl font-bold text-white font-tabular">
            {loading ? "..." : `${activeCount} Aktif`}
          </h3>
        </div>
      </div>

      {/* Banner Peringatan Stok Kosong */}
      {!loading && outOfStockCount > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm leading-relaxed">
              <span className="font-bold block">
                Peringatan: {outOfStockCount} produk kehabisan stok!
              </span>
              <span className="text-red-700">
                Produk:{" "}
                <strong className="font-semibold">
                  {outOfStockProducts
                    .slice(0, 3)
                    .map((p) => p.name)
                    .join(", ")}
                  {outOfStockCount > 3
                    ? `, dan ${outOfStockCount - 3} lainnya`
                    : ""}
                </strong>
                . Segera tambah stok agar tetap bisa dipesan pembeli.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRestockFirst(outOfStockProducts[0])}
            className="self-start sm:self-center shrink-0 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            + Tambah Stok
          </button>
        </div>
      )}
    </div>
  );
}