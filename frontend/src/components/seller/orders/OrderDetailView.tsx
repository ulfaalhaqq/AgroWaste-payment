"use client";

import React from "react";
import Link from "next/link";
import { getProductImageUrl } from "@/lib/api";
import {
  Order,
  canSellerProcessOrder,
  formatDate,
  formatRupiah,
  getOngkirPaymentInfo,
  paymentMethodLabel,
  statusBadge,
} from "./orderHelpers";

interface OrderDetailViewProps {
  orderId: string;
  order?: Order;
  loading: boolean;
  processingId: string | null;
  actionError: string | null;
  onOpenConfirm: (order: Order) => void;
  onOpenReject: (order: Order) => void;
  onShipOrder: (order: Order) => void;
}

export function OrderDetailView({
  orderId,
  order,
  loading,
  processingId,
  actionError,
  onOpenConfirm,
  onOpenReject,
  onShipOrder,
}: OrderDetailViewProps) {
  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center text-xs font-bold text-seller-textsecondary mb-2">
        <Link href="/seller/orders" className="hover:text-seller-primary">
          Pesanan
        </Link>
        <span className="mx-2">&rsaquo;</span>
        <span className="text-seller-textprimary">
          {order?.order_number ?? orderId.slice(0, 8).toUpperCase()}
        </span>
      </div>

      {loading && (
        <div className="p-12 text-center text-seller-textsecondary text-sm animate-pulse">
          Memuat detail pesanan...
        </div>
      )}

      {!loading && !order && (
        <div className="p-12 text-center">
          <p className="text-seller-textsecondary mb-4">
            Pesanan tidak ditemukan.
          </p>
          <Link
            href="/seller/orders"
            className="text-seller-primary font-bold text-sm hover:underline"
          >
            ← Kembali ke Daftar
          </Link>
        </div>
      )}

      {!loading &&
        order &&
        (() => {
          const { label, secondLine, cls } = statusBadge(order.status);
          const fullStatusLabel = secondLine ? `${label} ${secondLine}` : label;
          const items = order.items ?? [];
          const canProcess = canSellerProcessOrder(order);

          const hasBreakdown =
            order.subtotal_produk !== undefined && order.ongkir !== undefined;
          const subtotalProduk = hasBreakdown
            ? Number(order.subtotal_produk)
            : Number(order.total_price);
          const ongkir = hasBreakdown ? Number(order.ongkir) : 0;

          return (
            <>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                <h2 className="text-3xl font-bold tracking-tight text-seller-textprimary">
                  Detail Pesanan
                </h2>
                {order.status === "menunggu_pembayaran" && !canProcess && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 border border-orange-200 text-orange-700 rounded-xl text-xs font-bold">
                    {order.metode_pembayaran === "manual" &&
                    order.payment?.proof
                      ? "Bukti transfer sudah diunggah — menunggu verifikasi Admin"
                      : "Menunggu pembayaran dari pembeli sebelum dapat dikonfirmasi"}
                  </div>
                )}
                {canProcess && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => onOpenConfirm(order)}
                      disabled={processingId === order.id}
                      className="px-4 py-2 bg-seller-primary text-white rounded-xl text-sm font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {processingId === order.id
                        ? "Memproses..."
                        : "Terima Pesanan"}
                    </button>
                    <button
                      onClick={() => onOpenReject(order)}
                      disabled={processingId === order.id}
                      className="px-4 py-2 border-2 border-red-400 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      Tolak
                    </button>
                  </div>
                )}
                {order.status === "dikonfirmasi" &&
                  order.metode_pengiriman === "logistik" && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => onShipOrder(order)}
                        disabled={processingId === order.id}
                        className="px-4 py-2 bg-seller-primary text-white rounded-xl text-sm font-bold hover:bg-seller-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {processingId === order.id
                          ? "Memproses..."
                          : "Kirim Barang"}
                      </button>
                    </div>
                  )}
              </div>

              {actionError && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-semibold">
                  {actionError}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Ringkasan Status */}
                  <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-6 pb-6 border-b border-seller-hairline">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-seller-primary-light text-seller-primary flex items-center justify-center">
                          <svg
                            className="w-6 h-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-0.5">
                            ID PESANAN
                          </span>
                          <h3 className="text-lg font-bold text-seller-textprimary">
                            #
                            {order.order_number ??
                              order.id.slice(0, 8).toUpperCase()}
                          </h3>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-0.5">
                          TANGGAL PESANAN
                        </span>
                        <h3 className="text-sm font-bold text-seller-textprimary">
                          {formatDate(order.created_at)}
                        </h3>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-2">
                          STATUS
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${cls}`}
                        >
                          {fullStatusLabel}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-2">
                          METODE PENGIRIMAN
                        </span>
                        <span className="text-sm font-bold text-seller-textprimary capitalize">
                          {order.metode_pengiriman ?? "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-2">
                          PENDAPATAN PRODUK
                        </span>
                        <span className="text-lg font-bold text-seller-semgreen font-tabular">
                          {formatRupiah(subtotalProduk)}
                        </span>
                      </div>
                      {order.status === "ditolak" && order.rejection_reason && (
                        <div className="col-span-3 mt-2 p-3.5 bg-red-50 border border-red-200 rounded-xl">
                          <span className="text-[10px] font-bold text-red-700 tracking-wider block mb-1">
                            ALASAN PENOLAKAN
                          </span>
                          <p className="text-xs text-red-800 font-medium leading-relaxed">
                            {order.rejection_reason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Rincian Produk */}
                  <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden">
                    <div className="p-6 border-b border-seller-hairline">
                      <h3 className="text-lg font-bold text-seller-textprimary">
                        Rincian Produk
                      </h3>
                    </div>
                    <div className="divide-y divide-seller-hairline">
                      {items.length > 0 ? (
                        items.map((item, i) => (
                          <div key={i} className="p-6 flex gap-6 items-center">
                            <div className="w-16 h-16 rounded-xl bg-[#EAE6E1] shrink-0 flex items-center justify-center text-seller-textsecondary text-[10px] font-bold relative overflow-hidden border border-seller-hairline">
                              {item.product?.image_url ? (
                                <img
                                  src={getProductImageUrl(
                                    item.product.image_url,
                                  )}
                                  alt={item.product.name ?? "Produk"}
                                  className="absolute inset-0 w-full h-full object-cover"
                                  onError={(e) => {
                                    (
                                      e.currentTarget as HTMLImageElement
                                    ).style.display = "none";
                                  }}
                                />
                              ) : (
                                <span>IMG</span>
                              )}
                            </div>
                            <div className="flex-1">
                              <h4 className="text-base font-bold text-seller-textprimary">
                                {item.product?.name ?? "Produk"}
                              </h4>
                              <div className="flex gap-8 mt-2">
                                <div>
                                  <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block">
                                    HARGA/KG
                                  </span>
                                  <span className="text-sm font-bold text-seller-textprimary font-tabular">
                                    {formatRupiah(item.price_per_kg)}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block">
                                    JUMLAH
                                  </span>
                                  <span className="text-sm font-bold text-seller-textprimary font-tabular">
                                    {Number(item.quantity_kg).toLocaleString(
                                      "id-ID",
                                    )}{" "}
                                    kg
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-1">
                                SUBTOTAL
                              </span>
                              <span className="text-base font-bold text-seller-semgreen font-tabular">
                                {formatRupiah(
                                  Number(item.price_per_kg) *
                                    Number(item.quantity_kg),
                                )}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-6 text-xs text-seller-textsecondary">
                          Detail produk tidak tersedia.
                        </div>
                      )}
                    </div>

                    {/* Breakdown Subtotal + Ongkir + Total */}
                    <div className="p-6 bg-[#F9F8F6] border-t border-seller-hairline space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-seller-textsecondary">
                          Subtotal Produk
                        </span>
                        <span className="font-semibold text-seller-textprimary font-tabular">
                          {formatRupiah(subtotalProduk)}
                        </span>
                      </div>
                      {order.metode_pengiriman === "logistik" && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-seller-textsecondary">
                            Ongkos Kirim
                          </span>
                          <span className="font-semibold text-seller-textprimary font-tabular">
                            {formatRupiah(ongkir)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-2 border-t border-seller-hairline/60">
                        <span className="font-bold text-seller-textprimary">
                          Total Pesanan
                        </span>
                        <span className="text-xl font-bold text-seller-textprimary font-tabular">
                          {formatRupiah(order.total_price)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Laporan Logistik & Bukti Foto Kurir */}
                  {order.metode_pengiriman === "logistik" &&
                    (() => {
                      const {
                        isCod,
                        isOngkirPaid,
                        label: ongkirLabel,
                        fotoPickup,
                        fotoDelivery,
                      } = getOngkirPaymentInfo(order);

                      return (
                        <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-seller-hairline pb-4 gap-2">
                            <div>
                              <h3 className="text-lg font-bold text-seller-textprimary">
                                Laporan Logistik &amp; Bukti Foto Kurir
                              </h3>
                              <p className="text-xs text-seller-textsecondary">
                                {isCod
                                  ? "Bukti serah terima barang dan status pembayaran ongkir dari mitra kurir."
                                  : "Bukti serah terima barang dari mitra kurir. Ongkir sudah dibayar di muka saat checkout."}
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                                isOngkirPaid
                                  ? "bg-green-100 text-green-700 border border-green-200"
                                  : "bg-amber-100 text-amber-800 border border-amber-200"
                              }`}
                            >
                              Ongkir: {ongkirLabel}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            <div className="p-4 bg-seller-warmbg/50 border border-seller-hairline rounded-xl space-y-2">
                              <span className="text-xs font-bold text-seller-textprimary block">
                                Foto Bukti Pengambilan (Peternak)
                              </span>
                              {fotoPickup ? (
                                <a
                                  href={fotoPickup}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block rounded-xl overflow-hidden h-40 border border-seller-hairline hover:opacity-90 transition-opacity"
                                >
                                  <img
                                    src={fotoPickup}
                                    alt="Foto Pengambilan"
                                    className="w-full h-full object-cover"
                                  />
                                </a>
                              ) : (
                                <div className="h-40 border border-dashed border-seller-hairline rounded-xl flex items-center justify-center text-xs text-seller-textsecondary bg-white">
                                  Belum ada bukti foto pengambilan
                                </div>
                              )}
                            </div>

                            <div className="p-4 bg-seller-warmbg/50 border border-seller-hairline rounded-xl space-y-2">
                              <span className="text-xs font-bold text-seller-textprimary block">
                                Foto Bukti Penyerahan (Diterima Pembeli)
                              </span>
                              {fotoDelivery ? (
                                <a
                                  href={fotoDelivery}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block rounded-xl overflow-hidden h-40 border border-seller-hairline hover:opacity-90 transition-opacity"
                                >
                                  <img
                                    src={fotoDelivery}
                                    alt="Foto Penyerahan"
                                    className="w-full h-full object-cover"
                                  />
                                </a>
                              ) : (
                                <div className="h-40 border border-dashed border-seller-hairline rounded-xl flex items-center justify-center text-xs text-seller-textsecondary bg-white">
                                  Belum ada bukti foto penyerahan
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                </div>

                {/* Sidebar detail */}
                <div className="space-y-6">
                  <div className="bg-seller-surfacewhite border border-seller-hairline p-6 rounded-2xl">
                    <h3 className="font-bold text-seller-textprimary mb-4">
                      Informasi Pengiriman
                    </h3>
                    <div className="space-y-4 text-sm">
                      <div>
                        <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-1">
                          METODE
                        </span>
                        <p className="font-bold text-seller-textprimary capitalize">
                          {order.metode_pengiriman ?? "—"}
                        </p>
                      </div>
                      {order.alamat_pengiriman && (
                        <div>
                          <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-1">
                            ALAMAT PENGIRIMAN
                          </span>
                          <p className="text-seller-textprimary leading-relaxed">
                            {order.alamat_pengiriman}
                          </p>
                        </div>
                      )}
                      <div>
                        <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-1">
                          METODE PEMBAYARAN
                        </span>
                        <p className="font-bold text-seller-textprimary">
                          {paymentMethodLabel(order.metode_pembayaran)}
                        </p>
                      </div>

                      {order.metode_pembayaran === "manual" &&
                        order.payment?.proof && (
                          <div className="pt-4 border-t border-seller-hairline">
                            <span className="text-[10px] font-bold text-seller-textsecondary tracking-wider block mb-2">
                              BUKTI PEMBAYARAN
                            </span>
                            <a
                              href={getProductImageUrl(
                                order.payment.proof.image_path,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block rounded-xl overflow-hidden border border-seller-hairline hover:opacity-90 transition-opacity"
                            >
                              <img
                                src={getProductImageUrl(
                                  order.payment.proof.image_path,
                                )}
                                alt="Bukti Pembayaran"
                                className="w-full h-32 object-cover"
                                onError={(e) => {
                                  (
                                    e.currentTarget as HTMLImageElement
                                  ).style.display = "none";
                                }}
                              />
                            </a>
                            <p className="text-[10px] text-seller-textsecondary mt-1 text-center">
                              Klik gambar untuk memperbesar
                            </p>
                          </div>
                        )}

                      {order.metode_pembayaran === "midtrans" && (
                        <div className="pt-4 border-t border-seller-hairline">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-[11px] font-bold text-emerald-700">
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                            Dibayar otomatis via QRIS
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          );
        })()}
    </div>
  );
}