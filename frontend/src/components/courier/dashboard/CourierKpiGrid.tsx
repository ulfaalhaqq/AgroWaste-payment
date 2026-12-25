import React from "react";

interface CourierKpiGridProps {
  loading: boolean;
  totalCount: number;
  successCount: number;
  activeRoutesCount: number;
  scheduledCount: number;
}

export function CourierKpiGrid({
  loading,
  totalCount,
  successCount,
  activeRoutesCount,
  scheduledCount,
}: CourierKpiGridProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
      {/* Total Pengiriman */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-h-[112px] sm:min-h-[132px] hover:border-courier-primary/50 transition-colors shadow-2xs">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-courier-warmbg text-courier-textsecondary flex items-center justify-center shrink-0">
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
              d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
            />
          </svg>
        </div>
        <div className="mt-3 sm:mt-4">
          <span className="text-[11px] sm:text-xs text-courier-textsecondary block mb-0.5 sm:mb-1 leading-tight">
            Total Pengiriman Saya
          </span>
          <div className="text-xl sm:text-2xl xl:text-3xl font-bold font-tabular text-courier-textprimary leading-tight">
            {loading ? "..." : totalCount}
          </div>
        </div>
      </div>

      {/* Pengiriman Berhasil */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-h-[112px] sm:min-h-[132px] hover:border-courier-primary/50 transition-colors shadow-2xs">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-courier-primary/10 text-courier-primary flex items-center justify-center shrink-0">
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
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="mt-3 sm:mt-4">
          <span className="text-[11px] sm:text-xs text-courier-textsecondary block mb-0.5 sm:mb-1 leading-tight">
            Pengiriman Berhasil
          </span>
          <div className="text-xl sm:text-2xl xl:text-3xl font-bold font-tabular text-courier-textprimary leading-tight">
            {loading ? "..." : `${successCount} Selesai`}
          </div>
        </div>
      </div>

      {/* Rute Aktif & Terjadwal */}
      <div className="col-span-2 lg:col-span-1 bg-courier-surfacewhite border border-courier-hairline rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-h-[104px] sm:min-h-[132px] hover:border-courier-primary/50 transition-colors shadow-2xs">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-courier-warmbg text-courier-textsecondary flex items-center justify-center shrink-0">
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
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
            />
          </svg>
        </div>
        <div className="mt-3 sm:mt-4">
          <span className="text-[11px] sm:text-xs text-courier-textsecondary block mb-0.5 sm:mb-1 leading-tight">
            Rute Aktif &amp; Terjadwal
          </span>
          <div className="text-lg sm:text-xl xl:text-2xl font-bold font-tabular text-courier-textprimary leading-tight">
            {loading
              ? "..."
              : `${activeRoutesCount} Aktif / ${scheduledCount} Antrean`}
          </div>
        </div>
      </div>
    </div>
  );
}