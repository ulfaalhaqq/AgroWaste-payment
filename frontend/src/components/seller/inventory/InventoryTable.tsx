"use client";

import React from "react";
import {
  ArrowUpDown,
  ChevronDown,
  ListFilter,
  Layers,
  Package,
} from "lucide-react";
import { getProductImageUrl } from "@/lib/api";
import {
  Category,
  PRODUCTS_PER_PAGE,
  Product,
  categoryBadgeClass,
  formatRupiah,
  prettyCategory,
  statusInfo,
} from "./inventoryHelpers";

export type StockFilter = "all" | "available" | "empty";
export type SortOption =
  | "newest"
  | "stock_asc"
  | "stock_desc"
  | "price_asc"
  | "price_desc";

interface InventoryTableProps {
  loading: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (v: string) => void;
  stockFilter: StockFilter;
  onStockFilterChange: (v: StockFilter) => void;
  sortBy: SortOption;
  onSortByChange: (v: SortOption) => void;
  categories: Category[];
  visibleCount: number;
  paginatedProducts: Product[];
  safePage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  deletingId: string | null;
  getEffectiveStock: (p: Product) => number;
  onAdd: () => void;
  onView: (p: Product) => void;
  onRestock: (p: Product) => void;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
}

export function InventoryTable({
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  stockFilter,
  onStockFilterChange,
  sortBy,
  onSortByChange,
  categories,
  visibleCount,
  paginatedProducts,
  safePage,
  totalPages,
  onPageChange,
  deletingId,
  getEffectiveStock,
  onAdd,
  onView,
  onRestock,
  onEdit,
  onDelete,
}: InventoryTableProps) {
  return (
    <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
      {/* Toolbar Search + Filter + Sort + Tambah Produk */}
      <div className="p-4 border-b border-seller-hairline flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3">
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 flex-1">
          {/* Search */}
          <div className="relative w-full sm:w-56">
            <svg
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-seller-textsecondary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari nama produk..."
              className="w-full pl-9 pr-4 py-2 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs focus:outline-none focus:ring-1 focus:ring-seller-primary"
            />
          </div>

          {/* Filter Status */}
          <div className="relative w-full sm:w-auto">
            <ListFilter className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full sm:w-auto appearance-none pl-8 pr-8 py-2 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs font-medium text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="pending">Menunggu</option>
              <option value="ditolak">Ditolak</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Filter Kategori */}
          <div className="relative w-full sm:w-auto">
            <Layers className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="w-full sm:w-auto appearance-none pl-8 pr-8 py-2 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs font-medium text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {prettyCategory(c.name)}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Filter Stok */}
          <div className="relative w-full sm:w-auto">
            <Package className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={stockFilter}
              onChange={(e) =>
                onStockFilterChange(e.target.value as StockFilter)
              }
              className="w-full sm:w-auto appearance-none pl-8 pr-8 py-2 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs font-medium text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
            >
              <option value="all">Semua Stok</option>
              <option value="available">Stok Tersedia</option>
              <option value="empty">Stok Habis</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 justify-end">
          {/* Sort */}
          <div className="relative w-full sm:w-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as SortOption)}
              className="w-full sm:w-auto appearance-none pl-8 pr-8 py-2 border border-seller-hairline rounded-xl bg-white text-xs font-semibold text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
            >
              <option value="newest">Terbaru</option>
              <option value="stock_asc">Stok Terendah</option>
              <option value="stock_desc">Stok Tertinggi</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Tambah Produk */}
          <button
            type="button"
            onClick={onAdd}
            className="w-full sm:w-auto flex items-center gap-2 px-4 py-2 bg-seller-primary hover:bg-seller-primary-hover text-white rounded-xl text-xs font-bold transition-colors justify-center cursor-pointer shrink-0"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Tambah Produk
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-[#F9F8F6] text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider border-b border-seller-hairline">
            <tr>
              <th className="pl-6 pr-3 py-4 w-16 text-center">No</th>
              <th className="px-6 py-4">Detail Produk</th>
              <th className="px-6 py-4">Kategori</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Stok</th>
              <th className="px-6 py-4">Harga</th>
              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-seller-hairline bg-white">
            {loading && (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-8 text-center text-seller-textsecondary text-xs animate-pulse"
                >
                  Memuat produk...
                </td>
              </tr>
            )}
            {!loading && visibleCount === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-8 text-center text-seller-textsecondary text-xs"
                >
                  {search ||
                  statusFilter !== "all" ||
                  categoryFilter !== "all" ||
                  stockFilter !== "all"
                    ? "Tidak ada produk yang cocok dengan filter."
                    : 'Belum ada produk. Klik "Tambah Produk" untuk mulai.'}
                </td>
              </tr>
            )}
            {!loading &&
              paginatedProducts.map((p, index) => {
                const rowNumber = (safePage - 1) * PRODUCTS_PER_PAGE + index + 1;
                const { label, color, dot } = statusInfo(p.status);
                const stock = getEffectiveStock(p);
                const isOutOfStock = stock <= 0;

                return (
                  <tr
                    key={p.id}
                    className={`transition-colors ${
                      isOutOfStock
                        ? "bg-red-50/40 hover:bg-red-50/70"
                        : "hover:bg-seller-warmbg/30"
                    }`}
                  >
                    <td className="pl-6 pr-3 py-4 text-xs font-bold text-seller-textsecondary font-tabular text-center">
                      {rowNumber}
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className="flex items-center gap-4 cursor-pointer"
                        onClick={() => onView(p)}
                        title="Lihat detail produk"
                      >
                        <div className="w-10 h-10 rounded overflow-hidden bg-[#EAE6E1] flex items-center justify-center shrink-0 relative">
                          {p.image_url && (
                            <img
                              src={getProductImageUrl(p.image_url)}
                              alt={p.name}
                              className="absolute inset-0 w-full h-full object-cover"
                              onError={(e) => {
                                (
                                  e.currentTarget as HTMLImageElement
                                ).style.display = "none";
                              }}
                            />
                          )}
                          <span className="text-[10px] font-bold text-seller-textsecondary">
                            IMG
                          </span>
                        </div>
                        <div>
                          <div className="font-bold text-seller-textprimary text-sm">
                            {p.name}
                          </div>
                          <div className="text-[10px] text-seller-textsecondary mt-0.5 uppercase tracking-wider">
                            {p.jenis_ternak}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${categoryBadgeClass(p.category?.name)}`}
                      >
                        {prettyCategory(p.category?.name)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className={`flex items-center gap-1.5 text-[10px] font-bold tracking-wider ${color}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                        {label}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`font-bold font-tabular ${
                            isOutOfStock
                              ? "text-red-600"
                              : "text-seller-textprimary"
                          }`}
                        >
                          {stock.toLocaleString("id-ID")}{" "}
                          <span className="text-[10px] text-seller-textsecondary font-normal">
                            kg
                          </span>
                        </span>
                        {isOutOfStock && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 text-[10px] font-bold uppercase tracking-wider">
                            Stok Habis
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-seller-semgreen">
                        {formatRupiah(p.price)}
                      </div>
                      <div className="text-[10px] text-seller-textsecondary">
                        / {p.unit}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onView(p)}
                          className="p-1.5 text-seller-textsecondary hover:text-seller-primary hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                          title="Lihat Detail Produk"
                        >
                          <svg
                            className="w-4 h-4"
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
                        </button>
                        <button
                          type="button"
                          onClick={() => onRestock(p)}
                          className={`px-2 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                            isOutOfStock
                              ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                          }`}
                          title="Tambah Stok"
                        >
                          + Stok
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(p)}
                          className="p-1.5 text-seller-textsecondary hover:text-seller-primary hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit Produk"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(p)}
                          disabled={deletingId === p.id}
                          className="p-1.5 text-seller-textsecondary hover:text-seller-semred hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
                          title="Hapus Produk"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && visibleCount > PRODUCTS_PER_PAGE && (
        <div className="px-6 py-4 border-t border-seller-hairline flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-seller-textsecondary">
          <span>
            Menampilkan {(safePage - 1) * PRODUCTS_PER_PAGE + 1}–
            {Math.min(safePage * PRODUCTS_PER_PAGE, visibleCount)} dari{" "}
            {visibleCount} produk
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, safePage - 1))}
              disabled={safePage <= 1}
              className="px-3 py-1.5 rounded-lg border border-seller-hairline font-semibold hover:bg-seller-warmbg disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Sebelumnya
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                className={`w-8 h-8 rounded-lg font-bold font-tabular transition-colors cursor-pointer ${
                  page === safePage
                    ? "bg-seller-primary text-white"
                    : "border border-seller-hairline hover:bg-seller-warmbg"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
              disabled={safePage >= totalPages}
              className="px-3 py-1.5 rounded-lg border border-seller-hairline font-semibold hover:bg-seller-warmbg disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}