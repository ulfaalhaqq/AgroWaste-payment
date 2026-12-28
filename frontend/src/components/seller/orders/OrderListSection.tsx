"use client";

import React from "react";
import Link from "next/link";
import { ChevronDown, CreditCard, ListFilter } from "lucide-react";
import {
  ORDERS_PER_PAGE,
  Order,
  PAYMENT_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  canSellerProcessOrder,
  formatDate,
  formatRupiah,
  paymentMethodLabel,
  statusBadge,
} from "./orderHelpers";

interface OrderListSectionProps {
  loading: boolean;
  totalOrdersCount: number;
  visibleCount: number;
  paginatedOrders: Order[];
  search: string;
  onSearchChange: (v: string) => void;
  activeTab: string;
  onTabChange: (v: string) => void;
  paymentFilter: string;
  onPaymentFilterChange: (v: string) => void;
  sortOrder: "asc" | "desc";
  onToggleSort: () => void;
  safePage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  processingId: string | null;
  onOpenConfirm: (order: Order) => void;
  onOpenReject: (order: Order) => void;
  onShipOrder: (order: Order) => void;
}

export function OrderListSection({
  loading,
  totalOrdersCount,
  visibleCount,
  paginatedOrders,
  search,
  onSearchChange,
  activeTab,
  onTabChange,
  paymentFilter,
  onPaymentFilterChange,
  sortOrder,
  onToggleSort,
  safePage,
  totalPages,
  onPageChange,
  processingId,
  onOpenConfirm,
  onOpenReject,
  onShipOrder,
}: OrderListSectionProps) {
  return (
    <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 sm:p-6 border-b border-seller-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-wrap">
          <div className="relative w-full sm:w-52">
            <svg
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-seller-textsecondary"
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
              placeholder="Cari nomor atau produk..."
              className="w-full pl-8 pr-3 py-1.5 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs focus:outline-none focus:ring-1 focus:ring-seller-primary"
            />
          </div>

          <div className="relative w-full sm:w-44">
            <ListFilter className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={activeTab}
              onChange={(e) => onTabChange(e.target.value)}
              aria-label="Filter Status Pesanan"
              className="w-full appearance-none pl-8 pr-7 py-1.5 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs font-semibold text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
            >
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="relative w-full sm:w-44">
            <CreditCard className="w-3.5 h-3.5 text-seller-textsecondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={paymentFilter}
              onChange={(e) => onPaymentFilterChange(e.target.value)}
              aria-label="Filter Metode Pembayaran"
              className="w-full appearance-none pl-8 pr-7 py-1.5 border border-seller-hairline rounded-xl bg-[#F9F8F6] text-xs font-semibold text-seller-textprimary focus:outline-none focus:ring-1 focus:ring-seller-primary cursor-pointer"
            >
              {PAYMENT_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-seller-textsecondary pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-seller-primary-light text-seller-semgreen border border-seller-semgreen/25 text-xs font-bold font-tabular">
            <span className="w-1.5 h-1.5 rounded-full bg-seller-semgreen" />
            {visibleCount} Pesanan Masuk
          </span>

          <button
            type="button"
            onClick={onToggleSort}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#F4F1EA] border border-seller-hairline rounded-xl text-xs font-bold text-seller-textprimary transition-colors cursor-pointer"
            title="Urutkan berdasarkan tanggal pesanan"
          >
            <svg
              className="w-3.5 h-3.5 text-seller-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {sortOrder === "asc" ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4h13M3 8h9M3 12h5m6 8V4m0 16l-4-4m4 4l4-4"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4h5m-5 4h9m-9 4h13M16 4v16m0-16l-4 4m4-4l4 4"
                />
              )}
            </svg>
            {sortOrder === "asc" ? "Terlama" : "Terbaru"}
          </button>
        </div>
      </div>

      {/* State Loading / Kosong */}
      {loading && (
        <div className="px-6 py-10 text-center text-seller-textsecondary text-xs animate-pulse bg-white">
          Memuat pesanan...
        </div>
      )}
      {!loading && visibleCount === 0 && (
        <div className="px-6 py-10 text-center text-seller-textsecondary text-xs bg-white">
          {search || paymentFilter || activeTab !== "Semua"
            ? "Tidak ada pesanan yang cocok dengan filter."
            : "Tidak ada pesanan."}
        </div>
      )}

      {/* Tampilan Mobile: Card List */}
      {!loading && paginatedOrders.length > 0 && (
        <div className="md:hidden divide-y divide-seller-hairline bg-white">
          {paginatedOrders.map((order, index) => {
            const rowNumber = (safePage - 1) * ORDERS_PER_PAGE + index + 1;
            const { label, secondLine, cls } = statusBadge(order.status);
            const fullStatusLabel = secondLine ? `${label} ${secondLine}` : label;
            const orderNo =
              order.order_number ?? order.id.slice(0, 8).toUpperCase();
            const productName =
              order.items?.[0]?.product?.name ??
              order.product?.name ??
              "Pesanan AgroWaste";
            const extraItemCount = Math.max(0, (order.items?.length ?? 1) - 1);
            const canProcess = canSellerProcessOrder(order);
            const isAwaitingPayment =
              order.status === "menunggu_pembayaran" && !canProcess;
            const hasBreakdown =
              order.subtotal_produk !== undefined && order.ongkir !== undefined;
            const pendapatanProduk = hasBreakdown
              ? Number(order.subtotal_produk)
              : Number(order.total_price);

            return (
              <div key={order.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-seller-semgreen font-tabular">
                      #{rowNumber} · #{orderNo}
                    </span>
                    <div className="text-[11px] text-seller-textsecondary">
                      {formatDate(order.created_at)}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shrink-0 ${cls}`}
                  >
                    {fullStatusLabel}
                  </span>
                </div>

                <div>
                  <div className="font-semibold text-seller-textprimary text-sm leading-snug break-words">
                    {productName}
                  </div>
                  {extraItemCount > 0 && (
                    <div className="mt-1">
                      <Link
                        href={`/seller/orders?id=${order.id}`}
                        title={`Lihat semua ${extraItemCount + 1} produk dalam pesanan ini`}
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold font-tabular bg-red-100 text-red-700 border border-red-200 hover:bg-red-200/70 transition-colors"
                      >
                        +{extraItemCount} produk lainnya
                      </Link>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs bg-[#F9F8F6] rounded-xl px-3 py-2 border border-seller-hairline/70">
                  <span className="text-seller-textsecondary">
                    {paymentMethodLabel(order.metode_pembayaran)}
                  </span>
                  <span className="font-bold text-seller-textprimary font-tabular">
                    {formatRupiah(pendapatanProduk)}
                  </span>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Link
                      href={`/seller/orders?id=${order.id}`}
                      className="inline-block px-3 py-1.5 border border-seller-primary text-seller-primary rounded-lg text-xs font-bold hover:bg-seller-primary hover:text-white transition-colors"
                    >
                      Detail
                    </Link>
                    {canProcess && (
                      <>
                        <button
                          onClick={() => onOpenConfirm(order)}
                          disabled={processingId === order.id}
                          className="px-3 py-1.5 bg-seller-primary text-white rounded-lg text-xs font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          Terima
                        </button>
                        <button
                          onClick={() => onOpenReject(order)}
                          disabled={processingId === order.id}
                          className="px-3 py-1.5 border border-red-400 text-red-600 rounded-lg text-xs font-bold hover:bg-red-50 transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          Tolak
                        </button>
                      </>
                    )}
                    {order.status === "dikonfirmasi" &&
                      order.metode_pengiriman === "logistik" && (
                        <button
                          onClick={() => onShipOrder(order)}
                          disabled={processingId === order.id}
                          className="px-3 py-1.5 bg-seller-primary text-white rounded-lg text-xs font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          Kirim
                        </button>
                      )}
                  </div>
                  {isAwaitingPayment && (
                    <span className="inline-flex items-center px-2.5 py-1 bg-orange-50 border border-orange-200 text-orange-700 rounded-lg text-[11px] font-bold">
                      Menunggu Pembayaran Pembeli
                    </span>
                  )}
                  {order.status === "dikonfirmasi" &&
                    order.metode_pengiriman !== "logistik" && (
                      <span className="inline-flex items-center px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-[11px] font-bold">
                        Ambil Sendiri (Pickup)
                      </span>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tampilan Desktop: Tabel */}
      {!loading && paginatedOrders.length > 0 && (
        <div className="hidden md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9F8F6] text-[10px] font-bold text-seller-textsecondary uppercase tracking-wider border-b border-seller-hairline">
              <tr>
                <th className="pl-4 pr-2 py-3.5 w-11 text-center">No</th>
                <th className="px-3 py-3.5 w-[180px] max-w-[180px]">
                  Detail Pesanan
                </th>
                <th className="px-3 py-3.5 text-center whitespace-nowrap">
                  Pendapatan Produk
                </th>
                <th className="px-3 py-3.5 text-center">Pembayaran</th>
                <th className="px-3 py-3.5 text-center">Status</th>
                <th className="pl-3 pr-4 py-3.5 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-seller-hairline bg-white">
              {paginatedOrders.map((order, index) => {
                const rowNumber = (safePage - 1) * ORDERS_PER_PAGE + index + 1;
                const { label, secondLine, cls } = statusBadge(order.status);
                const orderNo =
                  order.order_number ?? order.id.slice(0, 8).toUpperCase();
                const productName =
                  order.items?.[0]?.product?.name ??
                  order.product?.name ??
                  "Pesanan AgroWaste";
                const extraItemCount = Math.max(
                  0,
                  (order.items?.length ?? 1) - 1,
                );
                const canProcess = canSellerProcessOrder(order);
                const isAwaitingPayment =
                  order.status === "menunggu_pembayaran" && !canProcess;
                const hasBreakdown =
                  order.subtotal_produk !== undefined &&
                  order.ongkir !== undefined;
                const pendapatanProduk = hasBreakdown
                  ? Number(order.subtotal_produk)
                  : Number(order.total_price);

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-seller-warmbg/30 transition-colors align-middle"
                  >
                    <td className="pl-4 pr-2 py-4 text-xs font-bold text-seller-textsecondary font-tabular text-center whitespace-nowrap">
                      {rowNumber}
                    </td>
                    <td className="px-3 py-4 w-[180px] max-w-[180px]">
                      <div className="font-bold text-seller-semgreen text-xs mb-0.5 whitespace-nowrap">
                        #{orderNo}
                      </div>
                      <div className="text-[11px] text-seller-textsecondary mb-1 whitespace-nowrap">
                        {formatDate(order.created_at)}
                      </div>
                      <div className="font-semibold text-seller-textprimary text-sm leading-snug break-words whitespace-normal">
                        {productName}
                      </div>
                      {extraItemCount > 0 && (
                        <div className="mt-1">
                          <Link
                            href={`/seller/orders?id=${order.id}`}
                            title={`Lihat semua ${extraItemCount + 1} produk dalam pesanan ini`}
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold font-tabular bg-red-100 text-red-700 border border-red-200 hover:bg-red-200/70 transition-colors"
                          >
                            +{extraItemCount} produk lainnya
                          </Link>
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-4 font-bold text-seller-textprimary font-tabular text-center whitespace-nowrap">
                      {formatRupiah(pendapatanProduk)}
                    </td>
                    <td className="px-3 py-4 text-center">
                      <span className="text-xs font-semibold text-seller-textsecondary">
                        {paymentMethodLabel(order.metode_pembayaran)}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-center">
                      <span
                        className={`inline-flex flex-col items-center justify-center px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase leading-tight ${cls}`}
                      >
                        <span>{label}</span>
                        {secondLine && <span>{secondLine}</span>}
                      </span>
                    </td>
                    <td className="pl-3 pr-4 py-4">
                      <div className="grid grid-cols-2 gap-1.5 w-fit">
                        <Link
                          href={`/seller/orders?id=${order.id}`}
                          className="inline-flex items-center justify-center px-2.5 py-1.5 border border-seller-primary text-seller-primary rounded-lg text-xs font-bold hover:bg-seller-primary hover:text-white transition-colors whitespace-nowrap"
                        >
                          Detail
                        </Link>
                        {canProcess && (
                          <>
                            <button
                              onClick={() => onOpenConfirm(order)}
                              disabled={processingId === order.id}
                              className="inline-flex items-center justify-center px-2.5 py-1.5 bg-seller-primary text-white rounded-lg text-xs font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                            >
                              Terima
                            </button>
                            <button
                              onClick={() => onOpenReject(order)}
                              disabled={processingId === order.id}
                              className="inline-flex items-center justify-center px-2.5 py-1.5 border border-red-400 text-red-600 rounded-lg text-xs font-bold hover:bg-red-50 transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                            >
                              Tolak
                            </button>
                          </>
                        )}
                        {isAwaitingPayment && (
                          <span className="col-span-2 inline-flex items-center justify-center px-2.5 py-1 bg-orange-50 border border-orange-200 text-orange-700 rounded-lg text-[10px] font-bold leading-tight text-center">
                            Belum Dibayar
                          </span>
                        )}
                        {order.status === "dikonfirmasi" &&
                          (order.metode_pengiriman === "logistik" ? (
                            <button
                              onClick={() => onShipOrder(order)}
                              disabled={processingId === order.id}
                              className="inline-flex items-center justify-center px-2.5 py-1.5 bg-seller-primary text-white rounded-lg text-xs font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                            >
                              Kirim
                            </button>
                          ) : (
                            <span className="col-span-2 inline-flex items-center justify-center px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-[10px] font-bold leading-tight text-center">
                              Ambil Sendiri
                            </span>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Paginasi */}
      <div className="p-4 border-t border-seller-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-seller-textsecondary bg-[#F9F8F6]">
        <span className="font-tabular">
          {visibleCount === 0
            ? `Menampilkan 0 dari ${totalOrdersCount} pesanan`
            : `Menampilkan ${(safePage - 1) * ORDERS_PER_PAGE + 1}–${Math.min(
                safePage * ORDERS_PER_PAGE,
                visibleCount,
              )} dari ${visibleCount} pesanan (total ${totalOrdersCount})`}
        </span>

        {!loading && visibleCount > ORDERS_PER_PAGE && (
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, safePage - 1))}
              disabled={safePage <= 1}
              className="px-3 py-1.5 rounded-lg bg-seller-surfacewhite border border-seller-hairline font-bold text-seller-textprimary hover:bg-seller-warmbg transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Sebelumnya
            </button>
            <span className="px-2 font-bold text-seller-textprimary font-tabular">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
              disabled={safePage >= totalPages}
              className="px-3 py-1.5 rounded-lg bg-seller-surfacewhite border border-seller-hairline font-bold text-seller-textprimary hover:bg-seller-warmbg transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Berikutnya
            </button>
          </div>
        )}
      </div>
    </div>
  );
}