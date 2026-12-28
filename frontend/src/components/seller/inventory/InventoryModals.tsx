"use client";

import React, { type ChangeEvent } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getProductImageUrl } from "@/lib/api";
import {
  Category,
  FormMode,
  JENIS_OPTIONS,
  Product,
  ProductForm,
  ProductMedia,
  SellerLocation,
  categoryBadgeClass,
  formatRupiah,
  getGallery,
  prettyCategory,
  statusInfo,
} from "./inventoryHelpers";

interface InventoryFormModalProps {
  isOpen: boolean;
  formMode: FormMode;
  form: ProductForm;
  setForm: React.Dispatch<React.SetStateAction<ProductForm>>;
  categories: Category[];
  editProductMedia: ProductMedia[];
  deletingImageId: string | null;
  images: File[];
  imagePreviews: string[];
  fileError: string | null;
  formError: string | null;
  formSuccess: string | null;
  submitting: boolean;
  submitLabel: string;
  sellerLocation: SellerLocation;
  formattedSellerAddress: string;
  hasSellerCoords: boolean;
  onClose: () => void;
  onSubmit: () => void;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (idx: number) => void;
  onDeleteExistingImage: (mediaId: string) => void;
}

export function InventoryFormModal({
  isOpen,
  formMode,
  form,
  setForm,
  categories,
  editProductMedia,
  deletingImageId,
  images,
  imagePreviews,
  fileError,
  formError,
  formSuccess,
  submitting,
  submitLabel,
  sellerLocation,
  formattedSellerAddress,
  hasSellerCoords,
  onClose,
  onSubmit,
  onFileChange,
  onRemoveImage,
  onDeleteExistingImage,
}: InventoryFormModalProps) {
  if (!isOpen) return null;

  const field = (
    key: keyof ProductForm,
    label: string,
    type = "text",
    placeholder = "",
  ) => (
    <div>
      <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
        {label}
      </label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-seller-textprimary">
            {formMode === "add" ? "Tambah Produk Baru" : "Edit Produk"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-seller-textsecondary hover:text-seller-textprimary text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>

        {formError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-seller-semred">
            {formError}
          </div>
        )}
        {formSuccess && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-seller-semgreen font-semibold">
            {formSuccess}
          </div>
        )}

        <div className="space-y-3">
          {field("name", "Nama Produk *", "text", "Kotoran Sapi Fermentasi")}

          <div>
            <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
              Kategori *
            </label>
            <select
              value={form.category_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, category_id: e.target.value }))
              }
              className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
            >
              <option value="">-- Pilih Kategori --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {prettyCategory(c.name)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
                Jenis Ternak *
              </label>
              <select
                value={form.jenis_ternak}
                onChange={(e) =>
                  setForm((f) => ({ ...f, jenis_ternak: e.target.value }))
                }
                className="w-full px-3 py-2 bg-seller-warmbg border border-seller-hairline rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-seller-primary"
              >
                {JENIS_OPTIONS.map((j) => (
                  <option key={j} value={j}>
                    {j.charAt(0).toUpperCase() + j.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            {field("kondisi", "Kondisi", "text", "fermentasi")}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {field("price", "Harga / kg *", "number", "2500")}
            {field("stock_kg", "Stok (kg) *", "number", "500")}
            {field("min_order_kg", "Min Order (kg)", "number", "10")}
          </div>

          <div>
            <label className="block text-xs font-semibold text-seller-textsecondary mb-1">
              Foto Produk (Maks 3 gambar, JPG/PNG, maks 2MB)
            </label>

            {formMode === "edit" && editProductMedia.length > 0 && (
              <div className="mb-3">
                <span className="block text-[11px] text-seller-textsecondary mb-1.5">
                  Gambar tersimpan ({editProductMedia.length}/3):
                </span>
                <div className="flex flex-wrap gap-2">
                  {editProductMedia.map((m) => (
                    <div
                      key={m.id}
                      className="relative w-20 h-20 rounded-lg overflow-hidden border border-seller-hairline bg-seller-warmbg"
                    >
                      <img
                        src={getProductImageUrl(m.original_url || m.url || "")}
                        alt="Gambar produk"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => onDeleteExistingImage(m.id)}
                        disabled={deletingImageId === m.id}
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                        title="Hapus gambar"
                      >
                        {deletingImageId === m.id ? "…" : "×"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              multiple
              onChange={onFileChange}
              disabled={
                (formMode === "edit" ? editProductMedia.length : 0) +
                  images.length >=
                3
              }
              className="w-full text-xs text-seller-textsecondary file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-seller-hairline file:text-xs file:font-semibold file:bg-seller-warmbg file:text-seller-textprimary hover:file:bg-gray-200 disabled:opacity-50"
            />
            {fileError && (
              <p className="text-xs text-seller-semred mt-1">{fileError}</p>
            )}
            {imagePreviews.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {imagePreviews.map((url, idx) => (
                  <div
                    key={url}
                    className="relative w-20 h-20 rounded-lg overflow-hidden border border-seller-hairline"
                  >
                    <img
                      src={url}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveImage(idx)}
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white text-xs flex items-center justify-center hover:bg-black cursor-pointer"
                      title="Hapus gambar"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {field(
            "description",
            "Deskripsi",
            "textarea" as unknown as string,
            "Keterangan produk...",
          )}

          <div className="p-3.5 rounded-xl bg-seller-warmbg border border-seller-hairline space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-seller-textprimary">
                <MapPin className="w-3.5 h-3.5 text-seller-primary shrink-0" />
                Lokasi &amp; Titik GIS Peternakan (Otomatis)
              </span>
              <Link
                href="/seller/settings?tab=lokasi"
                className="text-[11px] font-bold text-seller-primary hover:underline shrink-0"
              >
                Atur di Pengaturan
              </Link>
            </div>
            <p className="text-xs font-medium text-seller-textprimary">
              {formattedSellerAddress || "Lokasi belum diatur di profil akun"}
            </p>
            {hasSellerCoords && (
              <p className="text-[11px] text-seller-textsecondary font-tabular">
                Koordinat GIS: {sellerLocation.lat}, {sellerLocation.lng}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-seller-hairline text-xs font-semibold text-seller-textsecondary cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-seller-primary text-white text-xs font-semibold hover:bg-seller-primary-hover disabled:opacity-50 cursor-pointer"
          >
            {submitting ? submitLabel : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface DeleteProductModalProps {
  product: Product | null;
  deletingId: string | null;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteProductModal({
  product,
  deletingId,
  error,
  onClose,
  onConfirm,
}: DeleteProductModalProps) {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={() => {
        if (!deletingId) onClose();
      }}
    >
      <div
        className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-full bg-red-100 text-seller-semred flex items-center justify-center shrink-0">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-seller-textprimary">
              Hapus Produk?
            </h3>
            <p className="text-xs sm:text-sm text-seller-textsecondary leading-relaxed mt-1">
              Produk{" "}
              <span className="font-bold text-seller-textprimary">
                &ldquo;{product.name}&rdquo;
              </span>{" "}
              akan dihapus secara permanen. Tindakan ini tidak bisa dibatalkan.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-seller-semred font-semibold">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={deletingId === product.id}
            className="px-4 py-2 rounded-lg border border-seller-hairline text-xs font-bold text-seller-textsecondary hover:bg-seller-warmbg transition-colors disabled:opacity-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deletingId === product.id}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {deletingId === product.id ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddedProductSuccessModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl max-w-md w-full p-6 shadow-xl text-center space-y-4 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-seller-semgreen flex items-center justify-center mx-auto">
          <svg
            className="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-seller-textprimary">
          Produk Berhasil Ditambahkan
        </h3>
        <p className="text-sm text-seller-textsecondary leading-relaxed">
          Produk berhasil ditambahkan dan sedang menunggu verifikasi admin.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 bg-seller-primary hover:bg-seller-primary-hover text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}

interface ViewProductModalProps {
  product: Product | null;
  imageIdx: number;
  setImageIdx: (idx: number) => void;
  formattedSellerAddress: string;
  getEffectiveStock: (p: Product) => number;
  onClose: () => void;
  onEdit: (p: Product) => void;
}

export function ViewProductModal({
  product,
  imageIdx,
  setImageIdx,
  formattedSellerAddress,
  getEffectiveStock,
  onClose,
  onEdit,
}: ViewProductModalProps) {
  if (!product) return null;

  const gallery = getGallery(product);
  const activeImg = gallery[imageIdx] ?? gallery[0] ?? null;
  const st = statusInfo(product.status);
  const stock = getEffectiveStock(product);
  const displayAddress =
    [product.kecamatan, product.kabupaten, product.provinsi]
      .filter(Boolean)
      .join(", ") || formattedSellerAddress;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-seller-hairline pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${categoryBadgeClass(product.category?.name)}`}
              >
                {prettyCategory(product.category?.name)}
              </span>
              <span
                className={`flex items-center gap-1.5 text-[10px] font-bold tracking-wider ${st.color}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                {st.label}
              </span>
            </div>
            <h3 className="text-xl font-bold text-seller-textprimary">
              {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-seller-textsecondary hover:text-seller-textprimary text-sm px-2 py-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="w-full h-64 rounded-xl bg-seller-warmbg border border-seller-hairline overflow-hidden flex items-center justify-center">
            {activeImg ? (
              <img
                src={getProductImageUrl(activeImg)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs font-semibold text-seller-textsecondary">
                Tidak ada foto produk
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {gallery.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setImageIdx(idx)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border shrink-0 transition-all cursor-pointer ${
                    idx === imageIdx
                      ? "border-seller-primary ring-2 ring-seller-primary/30"
                      : "border-seller-hairline opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={getProductImageUrl(url)}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-seller-warmbg border border-seller-hairline">
            <span className="text-[10px] font-bold uppercase text-seller-textsecondary block">
              Harga
            </span>
            <span className="text-sm font-bold text-seller-semgreen font-tabular">
              {formatRupiah(product.price)} / {product.unit}
            </span>
          </div>
          <div
            className={`p-3 rounded-xl border ${
              stock <= 0
                ? "bg-red-50 border-red-200"
                : "bg-seller-warmbg border-seller-hairline"
            }`}
          >
            <span className="text-[10px] font-bold uppercase text-seller-textsecondary block">
              Stok Tersedia
            </span>
            <span
              className={`text-sm font-bold font-tabular ${
                stock <= 0 ? "text-red-600" : "text-seller-textprimary"
              }`}
            >
              {stock.toLocaleString("id-ID")} kg{stock <= 0 ? " (Habis)" : ""}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-seller-warmbg border border-seller-hairline">
            <span className="text-[10px] font-bold uppercase text-seller-textsecondary block">
              Min. Order
            </span>
            <span className="text-sm font-bold text-seller-textprimary font-tabular">
              {Number(product.min_order_kg || 1).toLocaleString("id-ID")} kg
            </span>
          </div>
          <div className="p-3 rounded-xl bg-seller-warmbg border border-seller-hairline">
            <span className="text-[10px] font-bold uppercase text-seller-textsecondary block">
              Jenis Ternak
            </span>
            <span className="text-sm font-bold text-seller-textprimary capitalize">
              {product.jenis_ternak || "—"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl border border-seller-hairline">
            <span className="font-semibold text-seller-textsecondary block mb-0.5">
              Kondisi
            </span>
            <span className="text-seller-textprimary font-medium">
              {product.kondisi || "—"}
            </span>
          </div>
          <div className="p-3 rounded-xl border border-seller-hairline">
            <span className="font-semibold text-seller-textsecondary block mb-0.5">
              Lokasi
            </span>
            <span className="text-seller-textprimary font-medium">
              {displayAddress || "—"}
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-seller-hairline text-xs">
          <span className="font-semibold text-seller-textsecondary block mb-1">
            Deskripsi
          </span>
          <p className="text-seller-textprimary whitespace-pre-line leading-relaxed">
            {product.description || "Tidak ada deskripsi."}
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-seller-hairline">
          <button
            type="button"
            onClick={() => {
              const target = product;
              onClose();
              onEdit(target);
            }}
            className="px-4 py-2 rounded-lg border border-seller-hairline text-xs font-semibold text-seller-textprimary hover:bg-seller-warmbg cursor-pointer"
          >
            Edit Produk
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-seller-primary text-white text-xs font-semibold hover:bg-seller-primary-hover cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

interface RestockModalProps {
  product: Product | null;
  addQty: string;
  setAddQty: (v: string) => void;
  restocking: boolean;
  error: string | null;
  onClose: () => void;
  onSave: () => void;
}

export function RestockModal({
  product,
  addQty,
  setAddQty,
  restocking,
  error,
  onClose,
  onSave,
}: RestockModalProps) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
        <h3 className="text-lg font-bold text-gray-900 mb-1">
          Tambah Stok Produk
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Produk:{" "}
          <span className="font-semibold text-gray-800">{product.name}</span>
        </p>

        <div className="bg-gray-50 rounded-lg p-3 mb-4 flex justify-between items-center text-sm">
          <span className="text-gray-600">Stok Saat Ini:</span>
          <span className="font-bold text-gray-900">
            {Number(product.stock_kg || 0)} kg
          </span>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Jumlah Tambahan Stok (kg)
          </label>
          <input
            type="number"
            min="1"
            step="any"
            value={addQty}
            onChange={(e) => setAddQty(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            placeholder="Contoh: 50"
          />
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>

        <div className="bg-emerald-50 rounded-lg p-3 mb-5 flex justify-between items-center text-sm">
          <span className="text-emerald-800 font-medium">Total Stok Baru:</span>
          <span className="font-bold text-emerald-700 text-base">
            {Number(product.stock_kg || 0) + (Number(addQty) || 0)} kg
          </span>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={restocking}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={restocking}
            className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {restocking ? "Menyimpan..." : "Simpan Stok"}
          </button>
        </div>
      </div>
    </div>
  );
}