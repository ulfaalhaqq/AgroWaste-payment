"use client";

import React, { useEffect, useState } from "react";
import { sellerBadgeClass, type Listing } from "./listingTypes";

interface ListingTableProps {
  listings: Listing[];
  totalCount: number;
  loading: boolean;
  hasSearch: boolean;
  onViewDetail: (listing: Listing) => void;
  onApprove: (listing: Listing) => void;
  onReject: (listing: Listing) => void;
}

const PAGE_SIZE = 10;

const PRODUCT_ICONS: Record<string, React.ReactElement> = {
  liquid: (
    <svg
      className="w-5 h-5 text-admin-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"
      />
    </svg>
  ),
  organic: (
    <svg
      className="w-5 h-5 text-admin-semgreen"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3"
      />
    </svg>
  ),
};

export function ListingTable({
  listings,
  totalCount,
  loading,
  hasSearch,
  onViewDetail,
  onApprove,
  onReject,
}: ListingTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(listings.length / PAGE_SIZE));

  // Reset ke halaman 1 jika jumlah data berubah akibat filter/pencarian
  useEffect(() => {
    setCurrentPage(1);
  }, [listings.length]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedListings = listings.slice(startIndex, startIndex + PAGE_SIZE);
  const endIndex = Math.min(startIndex + PAGE_SIZE, listings.length);

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left border-collapse">
          <thead>
            <tr className="border-b border-admin-hairline bg-[#F9F8F6] text-[10px] font-bold text-admin-textsecondary uppercase tracking-wider">
              <th className="pl-6 pr-3 py-3.5 w-14">No</th>
              <th className="px-4 py-3.5">Produk Komoditas</th>
              <th className="px-4 py-3.5">Nama Penjual</th>
              <th className="px-4 py-3.5">Kategori</th>
              <th className="px-4 py-3.5">Tanggal Pengajuan</th>
              <th className="px-4 py-3.5">Harga / Satuan</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-center">Aksi Moderasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-hairline">
            {loading && (
              <tr>
                <td
                  colSpan={8}
                  className="px-6 py-12 text-center text-admin-textsecondary text-sm animate-pulse"
                >
                  Memuat data pengajuan listing...
                </td>
              </tr>
            )}

            {!loading && paginatedListings.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center">
                  <p className="font-bold text-admin-textprimary mb-1">
                    {hasSearch ? "Tidak ditemukan" : "Semua pengajuan selesai"}
                  </p>
                  <p className="text-xs text-admin-textsecondary">
                    {hasSearch
                      ? "Tidak ada listing yang cocok dengan filter atau pencarian ini."
                      : "Tidak ada listing yang perlu ditinjau saat ini."}
                  </p>
                </td>
              </tr>
            )}

            {!loading &&
              paginatedListings.map((listing, index) => {
                const displayId = `AGW-${listing.id.slice(0, 8).toUpperCase()}`;
                const rowNumber = startIndex + index + 1;
                return (
                  <tr
                    key={listing.id}
                    className="hover:bg-admin-warmbg/40 transition-colors group text-xs"
                  >
                    <td className="pl-6 pr-3 py-3.5 text-xs font-bold text-admin-textsecondary font-tabular">
                      {rowNumber}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-admin-warmbg flex items-center justify-center shrink-0 border border-admin-hairline">
                          {listing.imageUrl ? (
                            <img
                              src={listing.imageUrl}
                              alt={listing.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display =
                                  "none";
                              }}
                            />
                          ) : (
                            PRODUCT_ICONS[listing.icon] || PRODUCT_ICONS.organic
                          )}
                        </div>
                        <div className="min-w-0 max-w-[200px]">
                          <div className="font-bold text-admin-textprimary truncate group-hover:text-admin-primary transition-colors">
                            {listing.title}
                          </div>
                          <span className="text-[11px] text-admin-textsecondary font-tabular block truncate">
                            ID: {displayId}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-admin-textprimary truncate max-w-[150px]">
                        {listing.seller}
                      </div>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${sellerBadgeClass(listing.sellerBadge)}`}
                      >
                        {listing.sellerBadge}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-admin-warmbg text-admin-textsecondary rounded-full whitespace-nowrap">
                        {listing.category}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-admin-textsecondary font-tabular whitespace-nowrap">
                      {listing.date}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="font-bold text-admin-primary font-tabular">
                        Rp {listing.price}{" "}
                        <span className="text-[10px] font-normal text-admin-textsecondary">
                          / {listing.unit}
                        </span>
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-600 border border-amber-200">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"
                          aria-hidden="true"
                        />
                        Menunggu
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex justify-center items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewDetail(listing)}
                          className="px-2.5 py-1 bg-white border border-admin-hairline text-admin-textprimary hover:bg-admin-warmbg text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 shadow-sm cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5 text-admin-textsecondary"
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
                        <button
                          type="button"
                          aria-label={`Setujui listing ${listing.title}`}
                          onClick={() => onApprove(listing)}
                          className="p-1.5 bg-green-50 border border-green-200 text-admin-semgreen hover:bg-admin-semgreen hover:text-white hover:border-transparent rounded-lg transition-all cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </button>
                        <button
                          type="button"
                          aria-label={`Tolak listing ${listing.title}`}
                          onClick={() => onReject(listing)}
                          className="p-1.5 bg-red-50 border border-red-200 text-admin-semred hover:bg-admin-semred hover:text-white hover:border-transparent rounded-lg transition-all cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M6 18L18 6M6 6l12 12"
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

      {/* Footer & Paginasi */}
      <div className="px-6 py-4 border-t border-admin-hairline bg-admin-surfacewhite flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-admin-textsecondary font-medium font-tabular">
          Menampilkan{" "}
          <span className="text-admin-textprimary font-bold">
            {listings.length === 0 ? 0 : `${startIndex + 1}–${endIndex}`}
          </span>{" "}
          dari{" "}
          <span className="text-admin-textprimary font-bold">{totalCount}</span>{" "}
          pengajuan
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