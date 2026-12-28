"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Check, Pencil, X } from "lucide-react";

const SellerLocationMapPicker = dynamic(
  () => import("./SellerLocationMapPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-64 sm:h-72 rounded-xl bg-seller-warmbg/60 border border-seller-hairline flex items-center justify-center text-xs text-seller-textsecondary animate-pulse">
        Memuat peta GIS...
      </div>
    ),
  },
);

interface SellerProfileFormProps {
  ownerName: string;
  setOwnerName: (v: string) => void;
  farmName: string;
  setFarmName: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  bankAccount: string;
  setBankAccount: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  provinsi: string;
  setProvinsi: (v: string) => void;
  kabupaten: string;
  setKabupaten: (v: string) => void;
  kecamatan: string;
  setKecamatan: (v: string) => void;
  lat: string;
  setLat: (v: string) => void;
  lng: string;
  setLng: (v: string) => void;
  isDetectingGps: boolean;
  onDetectGps: () => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
}

type SectionKey = "personal" | "farm" | "location" | null;

export function SellerProfileForm({
  ownerName,
  setOwnerName,
  farmName,
  setFarmName,
  description,
  setDescription,
  bankAccount,
  setBankAccount,
  email,
  setEmail,
  phone,
  setPhone,
  provinsi,
  setProvinsi,
  kabupaten,
  setKabupaten,
  kecamatan,
  setKecamatan,
  lat,
  setLat,
  lng,
  setLng,
  isDetectingGps,
  onDetectGps,
  submitting,
  onSubmit,
}: SellerProfileFormProps) {
  const [editingSection, setEditingSection] = useState<SectionKey>(null);

  const inputCls =
    "w-full px-4 py-2.5 bg-seller-surfacewhite border border-seller-hairline rounded-xl text-sm focus:outline-none focus:border-[#33463B] focus:ring-1 focus:ring-[#33463B] text-seller-textprimary";

  const editBtnCls =
    "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#33463B] hover:bg-[#25352c] text-white text-xs font-bold shadow-sm transition-all cursor-pointer";

  const handleSectionSubmit = async (e: React.FormEvent) => {
    await onSubmit(e);
    setEditingSection(null);
  };

  return (
    <div className="space-y-6">
      {/* 1. INFORMASI PRIBADI */}
      <form
        onSubmit={handleSectionSubmit}
        className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden shadow-sm"
      >
        <div className="bg-seller-warmbg/50 px-5 sm:px-6 py-4 border-b border-seller-hairline flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-[#33463B] text-sm">
              Informasi Pemilik &amp; Kontak
            </h3>
            <p className="text-[11px] text-seller-textsecondary">
              Identitas dasar dan kontak aktif peternak.
            </p>
          </div>

          {editingSection === "personal" ? (
            <button
              type="button"
              onClick={() => setEditingSection(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-seller-hairline bg-white hover:bg-seller-warmbg text-xs font-bold text-seller-textsecondary transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditingSection("personal")}
              className={editBtnCls}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6">
          {editingSection === "personal" ? (
            <div className="space-y-5 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    Nama Pemilik *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    No. Handphone *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`${inputCls} font-tabular`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                  Alamat Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-seller-hairline">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-seller-textsecondary hover:bg-seller-warmbg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#33463B] hover:bg-[#25352c] text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{submitting ? "Menyimpan..." : "Simpan"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 text-sm">
              <div>
                <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                  Nama Pemilik
                </span>
                <span className="font-semibold text-seller-textprimary">
                  {ownerName || "-"}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                  No. Handphone
                </span>
                <span className="font-semibold text-seller-textprimary font-tabular">
                  {phone || "-"}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                  Alamat Email
                </span>
                <span className="font-semibold text-seller-textprimary break-all">
                  {email || "-"}
                </span>
              </div>
            </div>
          )}
        </div>
      </form>

      {/* 2. DETAIL PETERNAKAN & REKENING */}
      <form
        onSubmit={handleSectionSubmit}
        className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden shadow-sm"
      >
        <div className="bg-seller-warmbg/50 px-5 sm:px-6 py-4 border-b border-seller-hairline flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-[#33463B] text-sm">
              Detail Peternakan &amp; Rekening Pembayaran
            </h3>
            <p className="text-[11px] text-seller-textsecondary">
              Informasi toko dan rekening penerima pembayaran dari pembeli.
            </p>
          </div>

          {editingSection === "farm" ? (
            <button
              type="button"
              onClick={() => setEditingSection(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-seller-hairline bg-white hover:bg-seller-warmbg text-xs font-bold text-seller-textsecondary transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditingSection("farm")}
              className={editBtnCls}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6">
          {editingSection === "farm" ? (
            <div className="space-y-5 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    Nama Peternakan *
                  </label>
                  <input
                    type="text"
                    required
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    Nomor Rekening Penjual
                  </label>
                  <input
                    type="text"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    placeholder="Contoh: BCA 1234567890 a.n. Budi"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ceritakan tentang peternakan Anda..."
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-seller-hairline">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-seller-textsecondary hover:bg-seller-warmbg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#33463B] hover:bg-[#25352c] text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{submitting ? "Menyimpan..." : "Simpan"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6">
                <div>
                  <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                    Nama Peternakan
                  </span>
                  <span className="font-semibold text-seller-textprimary">
                    {farmName || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                    Rekening Pembayaran
                  </span>
                  <span className="font-semibold text-seller-textprimary">
                    {bankAccount || "Belum diisi"}
                  </span>
                </div>
              </div>
              <div className="pt-3 border-t border-seller-hairline">
                <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                  Deskripsi Singkat
                </span>
                <p className="text-seller-textprimary leading-relaxed">
                  {description || "Belum ada deskripsi peternakan."}
                </p>
              </div>
            </div>
          )}
        </div>
      </form>

      {/* 3. LOKASI PRESISI PETERNAKAN (GIS & GPS) */}
      <form
        onSubmit={handleSectionSubmit}
        className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden shadow-sm"
      >
        <div className="bg-seller-warmbg/50 px-5 sm:px-6 py-4 border-b border-seller-hairline flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-[#33463B] text-sm">
              Lokasi Presisi Peternakan (GIS &amp; GPS)
            </h3>
            <p className="text-[11px] text-seller-textsecondary">
              Dibaca mitra kurir untuk merencanakan rute penjemputan limbah.
            </p>
          </div>

          {editingSection === "location" ? (
            <button
              type="button"
              onClick={() => setEditingSection(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-seller-hairline bg-white hover:bg-seller-warmbg text-xs font-bold text-seller-textsecondary transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditingSection("location")}
              className={editBtnCls}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6">
          {editingSection === "location" ? (
            <div className="space-y-5 animate-fade-in">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onDetectGps}
                  disabled={isDetectingGps}
                  className="px-3.5 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 transition-colors shadow-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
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
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  {isDetectingGps ? "Mendeteksi..." : "Deteksi GPS Presisi"}
                </button>
              </div>

              <SellerLocationMapPicker
                lat={lat}
                lng={lng}
                onChange={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    Latitude (Garis Lintang)
                  </label>
                  <input
                    type="text"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="-7.8924"
                    className={`${inputCls} font-tabular`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    Longitude (Garis Bujur)
                  </label>
                  <input
                    type="text"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="112.6563"
                    className={`${inputCls} font-tabular`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    Kecamatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={kecamatan}
                    onChange={(e) => setKecamatan(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    Kota / Kabupaten *
                  </label>
                  <input
                    type="text"
                    required
                    value={kabupaten}
                    onChange={(e) => setKabupaten(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-seller-textsecondary mb-2">
                    Provinsi *
                  </label>
                  <input
                    type="text"
                    required
                    value={provinsi}
                    onChange={(e) => setProvinsi(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-seller-hairline">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-seller-textsecondary hover:bg-seller-warmbg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#33463B] hover:bg-[#25352c] text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{submitting ? "Menyimpan..." : "Simpan"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6">
                <div>
                  <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                    Latitude
                  </span>
                  <span className="font-semibold text-seller-textprimary font-tabular">
                    {lat || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                    Longitude
                  </span>
                  <span className="font-semibold text-seller-textprimary font-tabular">
                    {lng || "-"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-6 pt-3 border-t border-seller-hairline">
                <div>
                  <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                    Kecamatan
                  </span>
                  <span className="font-semibold text-seller-textprimary">
                    {kecamatan || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                    Kota / Kabupaten
                  </span>
                  <span className="font-semibold text-seller-textprimary">
                    {kabupaten || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-seller-textsecondary uppercase tracking-wider block mb-1">
                    Provinsi
                  </span>
                  <span className="font-semibold text-seller-textprimary">
                    {provinsi || "-"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}