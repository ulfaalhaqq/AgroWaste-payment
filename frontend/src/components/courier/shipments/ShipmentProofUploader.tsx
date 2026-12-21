"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, Camera, CheckCircle2 } from "lucide-react";
import { ProofItem, Shipment } from "@/types/shipment";
import { formatRupiah, getOrderShippingCost } from "@/utils/shipmentPageHelpers";

interface ShipmentProofUploaderProps {
  shipment: Shipment;
  proof: ProofItem;
  onUpdateProof: (updates: Partial<ProofItem>) => void;
}

export function ShipmentProofUploader({
  shipment,
  proof,
  onUpdateProof,
}: ShipmentProofUploaderProps) {
  const [showOngkirConfirm, setShowOngkirConfirm] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const shippingCostFormatted = formatRupiah(getOrderShippingCost(shipment));
  const orderNo =
    shipment.order?.order_number || shipment.id.slice(0, 8).toUpperCase();
  const buyerName = shipment.order?.user?.name || "Pembeli";
  const nextPaidState = !proof.isOngkirPaid;

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "fotoPickup" | "fotoDelivery",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      onUpdateProof({ [field]: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmToggleOngkir = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateProof({ isOngkirPaid: nextPaidState });
    setShowOngkirConfirm(false);
  };

  const confirmModal =
    mounted && showOngkirConfirm
      ? createPortal(
          <div
            onClick={(e) => {
              e.stopPropagation();
              setShowOngkirConfirm(false);
            }}
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-[9999] p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-courier-surfacewhite w-full max-w-sm rounded-2xl border border-courier-hairline p-5 text-center space-y-3.5 animate-fade-in shadow-2xl"
            >
              <div
                className={`w-11 h-11 rounded-full mx-auto flex items-center justify-center ${
                  nextPaidState
                    ? "bg-green-100 text-[#009A44]"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {nextPaidState ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : (
                  <AlertCircle className="w-6 h-6" />
                )}
              </div>

              <div className="space-y-1">
                <h4 className="text-base font-bold text-courier-textprimary">
                  {nextPaidState
                    ? "Konfirmasi Ongkir Lunas?"
                    : "Batalkan Status Lunas?"}
                </h4>
                <p className="text-xs text-courier-textsecondary leading-relaxed">
                  {nextPaidState ? (
                    <>
                      Pastikan Anda sudah menerima pembayaran COD ongkir sebesar{" "}
                      <span className="font-bold text-courier-textprimary">
                        {shippingCostFormatted}
                      </span>{" "}
                      dari{" "}
                      <span className="font-bold text-courier-textprimary">
                        {buyerName}
                      </span>{" "}
                      (#{orderNo}).
                    </>
                  ) : (
                    <>
                      Status ongkir pesanan{" "}
                      <span className="font-bold text-courier-textprimary">
                        #{orderNo}
                      </span>{" "}
                      ({shippingCostFormatted}) akan dikembalikan menjadi{" "}
                      <span className="font-bold text-amber-800">
                        Belum Dibayar
                      </span>
                      .
                    </>
                  )}
                </p>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowOngkirConfirm(false);
                  }}
                  className="flex-1 px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmToggleOngkir}
                  className={`flex-1 px-3.5 py-2 text-white rounded-xl text-xs font-bold transition-colors shadow-2xs ${
                    nextPaidState
                      ? "bg-[#009A44] hover:bg-emerald-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {nextPaidState ? "Ya, Sudah Lunas" : "Ya, Ubah Belum Lunas"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="mt-4 pt-3.5 border-t border-dashed border-courier-hairline space-y-3">
      {/* Status Pembayaran Ongkir */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-courier-warmbg/40 p-3 rounded-xl border border-courier-hairline/60">
        <div>
          <span className="text-[9px] font-bold text-courier-textsecondary uppercase tracking-wider block">
            Status Pembayaran Ongkir ({shippingCostFormatted})
          </span>
          <div className="mt-1">
            <span
              className={`text-[10px] sm:text-[11px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider inline-block ${
                proof.isOngkirPaid
                  ? "bg-green-100 text-green-700 border border-green-200"
                  : "bg-amber-100 text-amber-800 border border-amber-200"
              }`}
            >
              {proof.isOngkirPaid
                ? "LUNAS (DITERIMA KURIR)"
                : "BELUM DIBAYAR (COD ONGKIR)"}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowOngkirConfirm(true);
          }}
          className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-colors border shadow-2xs shrink-0 ${
            proof.isOngkirPaid
              ? "bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
              : "bg-[#009A44] hover:bg-emerald-700 text-white border-transparent"
          }`}
        >
          {proof.isOngkirPaid ? "Tandai Belum Lunas" : "Tandai Ongkir LUNAS"}
        </button>
      </div>

      {/* Uploaders Foto Bukti */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Bukti Foto Pengambilan */}
        <div className="p-2.5 bg-white border border-courier-hairline rounded-xl space-y-1.5">
          <span className="text-[9px] font-bold text-courier-textsecondary uppercase tracking-wider block">
            Foto Bukti Pengambilan (Peternak)
          </span>
          {proof.fotoPickup ? (
            <div className="relative rounded-lg overflow-hidden border border-courier-hairline h-24 bg-gray-100">
              <img
                src={proof.fotoPickup}
                alt="Bukti Pengambilan"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateProof({ fotoPickup: null });
                }}
                className="absolute top-1.5 right-1.5 bg-black/70 text-white w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                ✕
              </button>
            </div>
          ) : (
            <label
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center justify-center h-20 border-2 border-dashed border-courier-hairline rounded-lg bg-courier-warmbg/30 hover:bg-courier-warmbg cursor-pointer transition-colors text-center p-2"
            >
              <Camera className="w-4 h-4 text-courier-textsecondary mb-0.5" />
              <span className="text-[11px] font-bold text-courier-primary">
                Unggah Foto Pickup
              </span>
              <span className="text-[9px] text-courier-textsecondary">
                Saat barang diambil dari peternak
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, "fotoPickup")}
              />
            </label>
          )}
        </div>

        {/* Bukti Foto Penyerahan */}
        <div className="p-2.5 bg-white border border-courier-hairline rounded-xl space-y-1.5">
          <span className="text-[9px] font-bold text-courier-textsecondary uppercase tracking-wider block">
            Foto Bukti Penyerahan (Pembeli)
          </span>
          {proof.fotoDelivery ? (
            <div className="relative rounded-lg overflow-hidden border border-courier-hairline h-24 bg-gray-100">
              <img
                src={proof.fotoDelivery}
                alt="Bukti Penyerahan"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateProof({ fotoDelivery: null });
                }}
                className="absolute top-1.5 right-1.5 bg-black/70 text-white w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                ✕
              </button>
            </div>
          ) : (
            <label
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center justify-center h-20 border-2 border-dashed border-courier-hairline rounded-lg bg-courier-warmbg/30 hover:bg-courier-warmbg cursor-pointer transition-colors text-center p-2"
            >
              <Camera className="w-4 h-4 text-courier-textsecondary mb-0.5" />
              <span className="text-[11px] font-bold text-courier-primary">
                Unggah Foto Penyerahan
              </span>
              <span className="text-[9px] text-courier-textsecondary">
                Saat barang diterima oleh pembeli
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, "fotoDelivery")}
              />
            </label>
          )}
        </div>
      </div>

      {/* Portal Modal ke document.body agar selalu pas di tengah layar aktif */}
      {confirmModal}
    </div>
  );
}