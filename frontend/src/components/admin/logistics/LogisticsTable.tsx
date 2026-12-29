"use client";

import React, { useEffect, useState } from "react";
import {
  getOrderStatusBadge,
  type Order,
  type Shipment,
} from "./logisticsTypes";

interface LogisticsTableProps {
  orders: Order[];
  shipments: Shipment[];
  totalCount: number;
  loading: boolean;
  onDetailClick: (order: Order, shipment?: Shipment) => void;
}

const PAGE_SIZE = 10;

export function LogisticsTable({
  orders,
  shipments,
  totalCount,
  loading,
  onDetailClick,
}: LogisticsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [orders.length]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedOrders = orders.slice(startIndex, startIndex + PAGE_SIZE);
  const endIndex = Math.min(startIndex + PAGE_SIZE, orders.length);

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-center border-collapse">
          <thead>
            <tr className="border-b border-admin-hairline bg-[#F9F8F6] text-[10px] font-bold text-admin-textsecondary uppercase tracking-wider">
              <th className="pl-6 pr-3 py-3.5 w-14 text-center">No</th>
              <th className="px-4 py-3.5 text-center">Nomor Order</th>
              <th className="px-4 py-3.5 text-center">Tanggal &amp; Waktu</th>
              <th className="px-4 py-3.5 text-center">Pihak Terkait</th>
              <th className="px-4 py-3.5 text-center">Kurir</th>
              <th className="px-4 py-3.5 text-center">Status</th>
              <th className="px-6 py-3.5 text-center w-32">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-hairline">
            {loading && (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-12 text-center text-admin-textsecondary text-sm animate-pulse"
                >
                  Memuat data logistik...
                </td>
              </tr>
            )}

            {!loading && paginatedOrders.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-12 text-center text-admin-textsecondary text-sm"
                >
                  Tidak ada data logistik untuk filter atau pencarian ini.
                </td>
              </tr>
            )}

            {!loading &&
              paginatedOrders.map((order, index) => {
                const rowNumber = startIndex + index + 1;
                const orderShipment = shipments.find(
                  (s) => s.order_id === order.id,
                );
                const hasCourier = Boolean(orderShipment?.logistik_profile);
                const courierName =
                  orderShipment?.logistik_profile?.company_name ??
                  orderShipment?.logistik_profile?.user?.name ??
                  "-";
                const vehiclePlate =
                  orderShipment?.logistik_profile?.vehicle_plate ?? "";
                const status = getOrderStatusBadge(order.status);

                const isLate =
                  order.status === "dikirim" &&
                  (Date.now() - new Date(order.updated_at).getTime()) /
                    (1000 * 60 * 60) >
                    24;

                const orderDate = new Date(order.created_at).toLocaleDateString(
                  "id-ID",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  },
                );
                const orderTime =
                  new Date(order.created_at).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }) + " WIB";

                const orderNumber =
                  order.order_number ??
                  `AW-${order.id.substring(0, 8).toUpperCase()}`;

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-admin-warmbg/40 transition-colors group text-xs"
                  >
                    <td className="pl-6 pr-3 py-3.5 text-center font-bold text-admin-textsecondary font-tabular">
                      {rowNumber}
                    </td>

                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <span className="text-xs font-semibold text-admin-primary font-tabular">
                        {orderNumber}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <div className="font-semibold text-admin-textprimary">
                        {orderDate}
                      </div>
                      <div className="text-[11px] text-admin-textsecondary font-tabular">
                        {orderTime}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <div className="inline-flex flex-col gap-1 text-xs font-medium text-admin-textprimary text-left">
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 bg-admin-semgreen/10 text-admin-semgreen flex items-center justify-center rounded text-[9px] font-bold shrink-0">
                            P
                          </span>
                          <span className="truncate max-w-[160px]">
                            {order.peternak?.peternak_profile
                              ?.nama_peternakan ??
                              order.peternak?.name ??
                              "Peternakan"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 bg-blue-100 text-blue-600 flex items-center justify-center rounded text-[9px] font-bold shrink-0">
                            B
                          </span>
                          <span className="truncate max-w-[160px]">
                            {order.user?.name ?? "Pembeli"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      {!hasCourier ? (
                        <span className="text-sm font-medium text-admin-textsecondary">
                          -
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-2.5 text-left">
                          {orderShipment?.logistik_profile?.user?.avatar_url ? (
                            <img
                              src={
                                orderShipment.logistik_profile.user.avatar_url
                              }
                              alt={courierName}
                              className="w-8 h-8 rounded-full object-cover border border-admin-hairline shrink-0"
                              onError={(e) => {
                                (
                                  e.currentTarget as HTMLImageElement
                                ).style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-admin-primary-light text-admin-primary flex items-center justify-center text-[11px] font-bold shrink-0">
                              {courierName.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-admin-textprimary truncate max-w-[160px]">
                              {courierName}
                            </div>
                            {vehiclePlate && (
                              <div className="text-[10px] font-medium text-admin-textsecondary font-tabular">
                                {vehiclePlate}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <div className="flex flex-col items-center gap-1">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${status.cls}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${status.dot}`}
                          />
                          {status.text}
                        </span>
                        {isLate && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-admin-semred text-[10px] font-bold">
                            &gt; 24 jam
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-3.5 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDetailClick(order, orderShipment)}
                        className="px-3 py-1.5 text-[11px] font-bold text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all border border-gray-200 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Footer Info & Paginasi */}
      <div className="px-6 py-4 border-t border-admin-hairline bg-admin-surfacewhite flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-admin-textsecondary font-medium font-tabular">
          Menampilkan{" "}
          <span className="text-admin-textprimary font-bold">
            {orders.length === 0 ? 0 : `${startIndex + 1}–${endIndex}`}
          </span>{" "}
          dari{" "}
          <span className="text-admin-textprimary font-bold">{totalCount}</span>{" "}
          pengiriman
        </span>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-admin-hairline bg-white text-admin-textprimary hover:bg-admin-warmbg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Sebelumnya
            </button>

            <span className="px-2.5 text-xs font-bold text-admin-textprimary font-tabular">
              Halaman {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-admin-hairline bg-white text-admin-textprimary hover:bg-admin-warmbg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Selanjutnya
            </button>
          </div>
        )}
      </div>
    </>
  );
}