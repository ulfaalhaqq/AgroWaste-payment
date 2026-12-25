import React from "react";
import Link from "next/link";
import { Shipment } from "@/types/shipment";
import { MAX_ACTIVE_TASKS_PREVIEW } from "@/utils/courierHelpers";

interface ActiveShipmentListProps {
  loading: boolean;
  allActiveTasks: Shipment[];
  previewTasks: Shipment[];
}

export function ActiveShipmentList({
  loading,
  allActiveTasks,
  previewTasks,
}: ActiveShipmentListProps) {
  return (
    <div className="lg:col-span-7 flex flex-col">
      {/* Header: di HP disusun 2 baris rapi agar judul & badge tidak terjepit */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-base sm:text-xl font-bold text-courier-textprimary truncate">
            Tugas Pengantaran Aktif
          </h3>
          {!loading && allActiveTasks.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-courier-primary/10 text-courier-primary font-tabular shrink-0 whitespace-nowrap">
              {previewTasks.length} dari {allActiveTasks.length}
            </span>
          )}
        </div>
        <Link
          href="/courier/shipments"
          className="text-xs font-bold text-courier-primary hover:underline shrink-0 whitespace-nowrap self-start sm:self-auto"
        >
          Buka Shipments →
        </Link>
      </div>

      <div className="space-y-3">
        {loading && (
          <div className="p-8 text-center text-xs text-courier-textsecondary animate-pulse bg-courier-surfacewhite border border-courier-hairline rounded-2xl">
            Memuat daftar tugas...
          </div>
        )}

        {!loading && previewTasks.length === 0 && (
          <div className="p-8 border border-dashed border-courier-hairline rounded-2xl text-center text-xs text-courier-textsecondary bg-courier-surfacewhite space-y-2">
            <p className="font-semibold text-courier-textprimary">
              Hari ini tidak ada tugas pengiriman aktif yang tertunda.
            </p>
            <p>
              Lihat riwayat dan semua daftar pengiriman lengkap di menu
              Shipments.
            </p>
          </div>
        )}

        {!loading &&
          previewTasks.map((task) => {
            const orderNo =
              task.order?.order_number || task.id.slice(0, 8).toUpperCase();
            const peternak = task.order?.peternak?.peternak_profile;
            const productTitle =
              task.order?.order_items?.[0]?.product?.name ||
              "Limbah Organik AgroWaste";
            const extraItems = Math.max(
              0,
              (task.order?.order_items?.length ?? 1) - 1,
            );
            const isTransit = task.status === "dalam_perjalanan";

            return (
              <Link
                key={task.id}
                href="/courier/shipments"
                className="bg-courier-surfacewhite border border-courier-hairline hover:border-courier-primary/50 p-3.5 sm:p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 hover:shadow-sm transition-all cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 sm:w-11 sm:h-11 ${
                      isTransit
                        ? "bg-orange-100 text-orange-600"
                        : "bg-green-100 text-green-700"
                    } rounded-xl flex items-center justify-center shrink-0`}
                  >
                    <svg
                      className="w-4 h-4 sm:w-5 sm:h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                      />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h4 className="font-bold text-courier-textprimary text-xs sm:text-sm truncate">
                        #{orderNo} — {productTitle}
                      </h4>
                      {extraItems > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-courier-warmbg text-courier-textsecondary shrink-0 font-tabular whitespace-nowrap">
                          +{extraItems} item
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs font-medium text-courier-textsecondary mt-0.5 truncate">
                      Jemput:{" "}
                      <span className="text-courier-primary font-bold">
                        {peternak?.nama_peternakan || "Peternak"}
                      </span>{" "}
                      • Kirim ke:{" "}
                      <span className="font-semibold text-courier-textprimary">
                        {task.order?.user?.name || "Pembeli"}
                      </span>
                    </p>
                  </div>
                </div>

                <span
                  className={`self-start sm:self-auto ml-12 sm:ml-0 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap ${
                    isTransit
                      ? "bg-orange-100 text-orange-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {isTransit ? "Dalam Perjalanan" : "Dijadwalkan"}
                </span>
              </Link>
            );
          })}

        {!loading && allActiveTasks.length > 0 && (
          <Link
            href="/courier/shipments"
            className="w-full py-2.5 px-4 rounded-xl bg-courier-warmbg/70 hover:bg-courier-warmbg border border-courier-hairline text-xs font-bold text-courier-textprimary flex items-center justify-center text-center gap-1.5 transition-colors"
          >
            <span>
              {allActiveTasks.length > MAX_ACTIVE_TASKS_PREVIEW
                ? `Lihat semua ${allActiveTasks.length} tugas & riwayat lengkap di menu Shipments →`
                : "Kelola & lihat riwayat pengiriman lengkap di menu Shipments →"}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}