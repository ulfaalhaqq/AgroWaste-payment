import React from "react";
import { Camera } from "lucide-react";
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

  return (
    <div className="mt-6 pt-5 border-t border-dashed border-courier-hairline space-y-4">
      {/* Status Pembayaran Ongkir */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-courier-warmbg/40 p-4 rounded-xl border border-courier-hairline/60">
        <div>
          <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-0.5">
            Status Pembayaran Ongkir (
            {formatRupiah(getOrderShippingCost(shipment))})
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`text-xs font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${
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
            onUpdateProof({ isOngkirPaid: !proof.isOngkirPaid });
          }}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors border shadow-sm shrink-0 ${
            proof.isOngkirPaid
              ? "bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
              : "bg-[#009A44] hover:bg-emerald-700 text-white border-transparent"
          }`}
        >
          {proof.isOngkirPaid ? "Tandai Belum Lunas" : "Tandai Ongkir LUNAS"}
        </button>
      </div>

      {/* Uploaders Foto Bukti */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Bukti Foto Pengambilan */}
        <div className="p-3.5 bg-white border border-courier-hairline rounded-xl space-y-2">
          <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider block">
            Foto Bukti Pengambilan (Peternak)
          </span>
          {proof.fotoPickup ? (
            <div className="relative rounded-lg overflow-hidden border border-courier-hairline h-32 bg-gray-100">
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
                className="absolute top-2 right-2 bg-black/70 text-white w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                ✕
              </button>
            </div>
          ) : (
            <label
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-courier-hairline rounded-lg bg-courier-warmbg/30 hover:bg-courier-warmbg cursor-pointer transition-colors text-center p-2"
            >
              <Camera className="w-5 h-5 text-courier-textsecondary mb-1" />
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
        <div className="p-3.5 bg-white border border-courier-hairline rounded-xl space-y-2">
          <span className="text-[10px] font-bold text-courier-textsecondary uppercase tracking-wider block">
            Foto Bukti Penyerahan (Pembeli)
          </span>
          {proof.fotoDelivery ? (
            <div className="relative rounded-lg overflow-hidden border border-courier-hairline h-32 bg-gray-100">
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
                className="absolute top-2 right-2 bg-black/70 text-white w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                ✕
              </button>
            </div>
          ) : (
            <label
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-courier-hairline rounded-lg bg-courier-warmbg/30 hover:bg-courier-warmbg cursor-pointer transition-colors text-center p-2"
            >
              <Camera className="w-5 h-5 text-courier-textsecondary mb-1" />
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
    </div>
  );
}