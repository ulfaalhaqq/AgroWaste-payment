"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ProofItem, Shipment } from "@/types/shipment";
import {
  buildBuyerWhatsAppUrl,
  formatRupiah,
  formatShipmentDate,
  getStatusBadge,
  isCompletedStatus,
  isOngoingStatus,
} from "@/utils/shipmentPageHelpers";
import { ShipmentProofUploader } from "./ShipmentProofUploader";
import { ShipmentInlineMap } from "./ShipmentInlineMap";

interface ShipmentCardProps {
  itemNumber: number;
  shipment: Shipment;
  isSelected: boolean;
  isUpdating: boolean;
  proof: ProofItem;
  onSelect: () => void;
  onUpdateProof: (updates: Partial<ProofItem>) => void;
  onOpenStatusConfirm: (id: string, nextStatus: string) => void;
  onOpenRejectConfirm?: (id: string) => void;
}

export function ShipmentCard({
  itemNumber,
  shipment,
  isSelected,
  isUpdating,
  proof,
  onSelect,
  onUpdateProof,
  onOpenStatusConfirm,
  onOpenRejectConfirm,
}: ShipmentCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const { label, cls } = getStatusBadge(shipment.status);
  const orderNo =
    shipment.order?.order_number || shipment.id.slice(0, 8).toUpperCase();
  const peternak = shipment.order?.peternak?.peternak_profile;
  const productTitle =
    shipment.order?.order_items?.[0]?.product?.name ||
    "Limbah Organik AgroWaste";
  const waUrl = buildBuyerWhatsAppUrl(shipment);

  const handleToggleExpand = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onSelect();
    setIsExpanded((prev) => !prev);
  };

  return (
    <div
      onClick={() => handleToggleExpand()}
      className={`bg-courier-surfacewhite border rounded-xl p-2.5 sm:p-3.5 shadow-2xs hover:shadow-sm transition-all cursor-pointer ${
        isSelected
          ? "border-courier-primary ring-1 ring-courier-primary"
          : "border-courier-hairline"
      }`}
    >
      {/* Baris Utama: Nomor, Info Order, Status & Tombol Expand */}
      <div className="flex justify-between items-start sm:items-center gap-2">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-courier-primary text-white text-[10px] sm:text-[11px] font-extrabold flex items-center justify-center shrink-0">
            {itemNumber}
          </span>

          <div className="hidden sm:flex w-8 h-8 bg-courier-warmbg text-courier-primary rounded-lg items-center justify-center border border-courier-hairline shrink-0">
            <svg
              className="w-4 h-4"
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

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-bold text-courier-textprimary text-xs sm:text-sm truncate leading-tight">
                #{orderNo}
              </h3>
              <span
                className={`px-1.5 py-0.2 rounded text-[8px] sm:text-[9px] font-bold uppercase tracking-wide ${
                  proof.isOngkirPaid
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {proof.isOngkirPaid ? "Lunas" : "COD Ongkir"}
              </span>
            </div>

            <p className="text-[10px] sm:text-[11px] text-courier-textsecondary mt-0.5 truncate">
              {formatShipmentDate(shipment.created_at)}
              {!isExpanded && (
                <>
                  {" "}
                  •{" "}
                  <span className="font-semibold text-courier-textprimary">
                    {shipment.order?.user?.name || "Pembeli"}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Badge Status + Tombol Buka Tutup */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-bold tracking-wider uppercase flex items-center gap-1 ${cls}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {label}
          </span>

          <button
            type="button"
            onClick={handleToggleExpand}
            aria-expanded={isExpanded}
            title={isExpanded ? "Tutup detail" : "Buka detail"}
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-courier-warmbg hover:bg-courier-primary/10 text-courier-textsecondary hover:text-courier-primary border border-courier-hairline flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Konten Detail (Collapsible) */}
      {isExpanded && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-3 pt-3 border-t border-courier-hairline/70 cursor-default"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
            <div className="relative pl-4">
              <div className="absolute left-1.5 top-1.5 bottom-1.5 w-0.5 border-l-2 border-dotted border-courier-hairline" />

              <div className="relative mb-3">
                <div className="absolute -left-4 top-1 w-2 h-2 rounded-full bg-courier-primary border-2 border-white shadow-2xs" />
                <span className="text-[8px] sm:text-[9px] font-bold text-courier-textsecondary tracking-wider uppercase block">
                  PICKUP (PETERNAK)
                </span>
                <h4 className="text-xs font-bold text-courier-textprimary">
                  {peternak?.nama_peternakan ||
                    shipment.order?.peternak?.name ||
                    "Peternak"}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-courier-textsecondary">
                  {peternak?.kecamatan || ""}, {peternak?.kabupaten || ""},{" "}
                  {peternak?.provinsi || ""}
                </p>
              </div>

              <div className="relative">
                <div className="absolute -left-4 top-1 w-2 h-2 rounded-full bg-courier-primary border-2 border-white shadow-2xs" />
                <span className="text-[8px] sm:text-[9px] font-bold text-courier-textsecondary tracking-wider uppercase block">
                  DELIVERY (PEMBELI)
                </span>
                <h4 className="text-xs font-bold text-courier-textprimary">
                  {shipment.order?.user?.name || "Pembeli"}
                </h4>
                <p
                  className="text-[10px] sm:text-[11px] text-courier-textsecondary"
                  title={shipment.order?.alamat_pengiriman || ""}
                >
                  {shipment.order?.alamat_pengiriman || "Alamat tidak lengkap"}
                </p>
              </div>
            </div>

            <div className="bg-courier-warmbg/50 p-2.5 rounded-xl border border-courier-hairline/50">
              <span className="text-[8px] sm:text-[9px] font-bold text-courier-textsecondary tracking-wider uppercase block mb-0.5">
                Item Pesanan
              </span>
              <h5 className="text-xs font-bold text-courier-primary">
                {productTitle}
              </h5>
              <p className="text-[10px] sm:text-[11px] text-courier-textsecondary mt-0.5">
                Total Nilai: {formatRupiah(shipment.order?.total_price || 0)}
              </p>
              {shipment.tracking_notes && (
                <div className="mt-1.5 pt-1.5 border-t border-courier-hairline/50 text-[10px] sm:text-[11px] text-courier-textsecondary">
                  <span className="font-bold text-courier-textprimary block">
                    Catatan Terakhir:
                  </span>
                  &quot;{shipment.tracking_notes}&quot;
                </div>
              )}
            </div>
          </div>

          {/* Peta GIS Inline Khusus Tampilan Mobile/Tablet (< lg) */}
          <div className="lg:hidden mt-3">
            <ShipmentInlineMap shipment={shipment} />
          </div>

          <ShipmentProofUploader
            shipment={shipment}
            proof={proof}
            onUpdateProof={onUpdateProof}
          />
        </div>
      )}

      {/* Baris Bawah: Proporsional di Mobile & Desktop */}
      <div className="mt-2 pt-2 border-t border-courier-hairline/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-lg text-[10px] sm:text-[11px] font-bold transition-colors shadow-2xs"
            >
              <svg
                className="w-3 h-3 shrink-0"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.554 4.118 1.528 5.849L.057 23.885l6.224-1.632A11.955 11.955 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.007-1.372l-.359-.213-3.694.969.986-3.601-.234-.371A9.818 9.818 0 1112 21.818z" />
              </svg>
              <span>Chat</span>
              <span className="hidden sm:inline">Pembeli</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleToggleExpand}
            className="text-[10px] sm:text-[11px] font-bold text-courier-primary hover:underline px-1 py-0.5 cursor-pointer"
          >
            {isExpanded ? (
              "Tutup Detail"
            ) : (
              <>
                <span className="lg:hidden">Detail, Peta &amp; Bukti</span>
                <span className="hidden lg:inline">Detail &amp; Bukti</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          {shipment.status === "dijadwalkan" && (
            <>
              {onOpenRejectConfirm && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenRejectConfirm(shipment.id);
                  }}
                  disabled={isUpdating}
                  className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg text-[10px] sm:text-[11px] font-bold transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  Tolak
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenStatusConfirm(shipment.id, "sedang_berjalan");
                }}
                disabled={isUpdating}
                className="px-3 py-1 bg-courier-primary hover:opacity-90 text-white rounded-lg text-[10px] sm:text-[11px] font-bold transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
              >
                Mulai Kirim
              </button>
            </>
          )}
          {isOngoingStatus(shipment.status) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenStatusConfirm(shipment.id, "selesai");
              }}
              disabled={isUpdating}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] sm:text-[11px] font-bold transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            >
              Konfirmasi Sampai
            </button>
          )}
          {isCompletedStatus(shipment.status) && (
            <span className="text-[10px] sm:text-[11px] text-seller-semgreen font-bold flex items-center gap-1">
              ✓ Selesai
            </span>
          )}
        </div>
      </div>
    </div>
  );
}