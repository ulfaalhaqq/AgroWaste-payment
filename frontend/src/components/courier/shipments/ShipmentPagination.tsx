import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ShipmentPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function ShipmentPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: ShipmentPaginationProps) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-courier-hairline">
      <p className="text-[11px] sm:text-xs text-courier-textsecondary">
        Menampilkan{" "}
        <span className="font-bold text-courier-textprimary">
          {startItem}–{endItem}
        </span>{" "}
        dari{" "}
        <span className="font-bold text-courier-textprimary">{totalItems}</span>{" "}
        pengiriman
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Halaman sebelumnya"
            className="w-8 h-8 rounded-lg border border-courier-hairline bg-courier-surfacewhite hover:bg-courier-warmbg disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center text-courier-textprimary transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                currentPage === page
                  ? "bg-courier-primary text-white shadow-2xs"
                  : "border border-courier-hairline bg-courier-surfacewhite hover:bg-courier-warmbg text-courier-textprimary"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Halaman berikutnya"
            className="w-8 h-8 rounded-lg border border-courier-hairline bg-courier-surfacewhite hover:bg-courier-warmbg disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center text-courier-textprimary transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}