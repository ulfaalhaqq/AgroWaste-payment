"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  REJECTION_REASONS,
  type Listing,
  type PendingAction,
} from "./listingTypes";

interface ListingDetailModalProps {
  listing: Listing | null;
  onClose: () => void;
  onApprove: (listing: Listing) => void;
  onReject: (listing: Listing) => void;
}

export function ListingDetailModal({
  listing,
  onClose,
  onApprove,
  onReject,
}: ListingDetailModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !listing) return null;

  return createPortal(
    <div
      className="fixed inset-0 bg-black/40 z-[9999] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-admin-surfacewhite rounded-[32px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-2xl space-y-5 border border-admin-hairline relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Tutup modal detail"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-admin-warmbg flex items-center justify-center text-admin-textsecondary hover:text-admin-textprimary hover:bg-admin-hairline transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-admin-warmbg shrink-0 border border-admin-hairline flex items-center justify-center shadow-inner">
            {listing.imageUrl ? (
              <img
                src={listing.imageUrl}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <svg className="w-8 h-8 text-admin-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-admin-primary bg-admin-primary-light px-2.5 py-0.5 rounded-full inline-block">
                {listing.category}
              </span>
              {listing.jenisTernak && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full inline-block">
                  {listing.jenisTernak}
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-admin-textprimary leading-snug">
              {listing.title}
            </h3>
            <p className="text-xs text-admin-textsecondary font-tabular mt-0.5">
              ID: AGW-{listing.id.slice(0, 8).toUpperCase()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-admin-warmbg/80 border border-admin-hairline p-4 rounded-2xl text-xs">
          <div>
            <span className="text-admin-textsecondary block text-[10px] font-bold uppercase tracking-wider mb-0.5">
              Nama Penjual
            </span>
            <span className="font-bold text-admin-textprimary truncate block">
              {listing.seller}
            </span>
          </div>
          <div>
            <span className="text-admin-textsecondary block text-[10px] font-bold uppercase tracking-wider mb-0.5">
              Harga Satuan
            </span>
            <span className="font-bold text-admin-primary font-tabular">
              Rp {listing.price} / {listing.unit}
            </span>
          </div>
          <div>
            <span className="text-admin-textsecondary block text-[10px] font-bold uppercase tracking-wider mb-0.5">
              Stok Tersedia
            </span>
            <span className="font-bold text-admin-textprimary font-tabular">
              {listing.stockKg
                ? `${listing.stockKg.toLocaleString("id-ID")} ${listing.unit}`
                : "5.000 kg"}
            </span>
          </div>
          <div>
            <span className="text-admin-textsecondary block text-[10px] font-bold uppercase tracking-wider mb-0.5">
              Min. Pembelian
            </span>
            <span className="font-bold text-admin-textprimary font-tabular">
              {listing.minOrderKg
                ? `${listing.minOrderKg.toLocaleString("id-ID")} ${listing.unit}`
                : "100 kg"}
            </span>
          </div>
          <div>
            <span className="text-admin-textsecondary block text-[10px] font-bold uppercase tracking-wider mb-0.5">
              Kondisi Produk
            </span>
            <span className="font-semibold text-admin-textprimary">
              {listing.kondisi || "Kering Fermentasi"}
            </span>
          </div>
          <div>
            <span className="text-admin-textsecondary block text-[10px] font-bold uppercase tracking-wider mb-0.5">
              Asal Lokasi
            </span>
            <span className="font-semibold text-admin-textprimary truncate block">
              {listing.kabupaten
                ? `${listing.kabupaten}, ${listing.provinsi || ""}`
                : "Malang, Jawa Timur"}
            </span>
          </div>
          <div>
            <span className="text-admin-textsecondary block text-[10px] font-bold uppercase tracking-wider mb-0.5">
              Tanggal Pengajuan
            </span>
            <span className="font-semibold text-admin-textprimary">
              {listing.date}
            </span>
          </div>
          <div>
            <span className="text-admin-textsecondary block text-[10px] font-bold uppercase tracking-wider mb-0.5">
              Status Moderasi
            </span>
            <span className="font-bold text-amber-600">Menunggu Tinjauan</span>
          </div>
        </div>

        {listing.nutrisi && Object.keys(listing.nutrisi).length > 0 && (
          <div>
            <span className="text-xs font-bold text-admin-textsecondary uppercase tracking-wider block mb-1.5">
              Kandungan Nutrisi / Uji Lab
            </span>
            <div className="flex flex-wrap gap-2">
              {Object.entries(listing.nutrisi).map(([key, val]) => (
                <span
                  key={key}
                  className="px-2.5 py-1 bg-green-50 border border-green-200 text-admin-semgreen font-bold text-[11px] rounded-lg"
                >
                  {key.toUpperCase()}: {val}
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <span className="text-xs font-bold text-admin-textsecondary uppercase tracking-wider block mb-1.5">
            Deskripsi Produk Lengkap
          </span>
          <p className="text-xs text-admin-textprimary leading-relaxed bg-white border border-admin-hairline p-3.5 rounded-2xl max-h-36 overflow-y-auto">
            {listing.description || "Tidak ada deskripsi tambahan dari penjual."}
          </p>
        </div>

        <div className="flex gap-3 pt-2 border-t border-admin-hairline justify-end">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReject(listing);
            }}
            className="px-5 py-2.5 bg-red-50 hover:bg-red-100 text-admin-semred border border-red-200 text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Tolak Listing
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onApprove(listing);
            }}
            className="px-5 py-2.5 bg-admin-primary hover:bg-admin-primary-hover text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-admin-primary/20 cursor-pointer"
          >
            Setujui Listing
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

interface ListingConfirmModalProps {
  pendingAction: PendingAction;
  rejectionReason: string;
  onRejectionReasonChange: (val: string) => void;
  onCancel: () => void;
  onConfirmApprove: () => void;
  onConfirmReject: () => void;
}

export function ListingConfirmModal({
  pendingAction,
  rejectionReason,
  onRejectionReasonChange,
  onCancel,
  onConfirmApprove,
  onConfirmReject,
}: ListingConfirmModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !pendingAction) return null;

  return createPortal(
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999] p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onCancel}
    >
      <div
        className="bg-admin-surfacewhite w-full max-w-sm rounded-3xl border border-admin-hairline overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {pendingAction.type === "approve" ? (
          <div className="p-6 space-y-5">
            <div className="w-12 h-12 bg-admin-primary/10 text-admin-primary rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="text-center space-y-2">
              <h3 id="modal-title" className="text-lg font-bold text-admin-textprimary">
                Setujui Listing
              </h3>
              <p className="text-sm text-admin-textsecondary">
                Listing{" "}
                <span className="font-bold text-admin-textprimary">
                  &quot;{pendingAction.listing.title}&quot;
                </span>{" "}
                akan disetujui dan langsung tampil untuk pembeli. Lanjutkan?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 bg-admin-warmbg text-admin-textsecondary rounded-xl text-sm font-bold hover:bg-admin-hairline transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onConfirmApprove}
                className="px-4 py-2.5 bg-admin-primary text-white rounded-xl text-sm font-bold shadow-md shadow-admin-primary/20 hover:bg-admin-primary-hover transition-colors cursor-pointer"
              >
                Setujui Sekarang
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="text-center space-y-2 mb-2">
              <h3 id="modal-title" className="text-lg font-bold text-admin-textprimary">
                Tolak Listing
              </h3>
              <p className="text-sm text-admin-textsecondary">
                Pilih alasan penolakan untuk{" "}
                <span className="font-bold text-admin-textprimary">
                  &quot;{pendingAction.listing.title}&quot;
                </span>
                . Peternak akan menerima notifikasi ini.
              </p>
            </div>
            <div>
              <label className="block text-xs font-bold text-admin-textsecondary mb-1.5">
                Alasan Penolakan
              </label>
              <select
                value={rejectionReason}
                onChange={(e) => onRejectionReasonChange(e.target.value)}
                className="w-full px-4 py-2.5 bg-admin-warmbg border border-admin-hairline rounded-xl text-sm text-admin-textprimary focus:outline-none focus:ring-1 focus:ring-admin-primary"
              >
                {REJECTION_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-admin-hairline mt-2">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 bg-admin-warmbg text-admin-textsecondary rounded-xl text-sm font-bold hover:bg-admin-hairline transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onConfirmReject}
                className="px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold shadow-md shadow-red-600/20 hover:bg-red-700 transition-colors cursor-pointer"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}