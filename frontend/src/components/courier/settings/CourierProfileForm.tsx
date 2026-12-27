"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Check, Pencil, X } from "lucide-react";
import { calculateDeliveryCost } from "@/lib/location";
import {
  CustomVehicleDropdown,
  VehicleType,
} from "./CustomVehicleDropdown";
import { MotorIcon, TruckIcon } from "./VehicleIcons";

const CourierLocationMapPicker = dynamic(
  () => import("./CourierLocationMapPicker"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-64 sm:h-72 rounded-xl bg-courier-warmbg/60 border border-courier-hairline flex items-center justify-center text-xs text-courier-textsecondary animate-pulse">
        Memuat peta GIS...
      </div>
    ),
  },
);

interface CourierProfileFormProps {
  fullName: string;
  setFullName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  companyName: string;
  setCompanyName: (v: string) => void;
  vehiclePlate: string;
  setVehiclePlate: (v: string) => void;
  vehicleType: VehicleType;
  setVehicleType: (v: VehicleType) => void;
  lat: string;
  setLat: (v: string) => void;
  lng: string;
  setLng: (v: string) => void;
  kecamatan: string;
  setKecamatan: (v: string) => void;
  kabupaten: string;
  setKabupaten: (v: string) => void;
  provinsi: string;
  setProvinsi: (v: string) => void;
  isDetectingGps: boolean;
  onDetectGps: () => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

type SectionKey = "personal" | "vehicle" | "location" | null;

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);
}

export function CourierProfileForm({
  fullName,
  setFullName,
  phone,
  setPhone,
  email,
  setEmail,
  companyName,
  setCompanyName,
  vehiclePlate,
  setVehiclePlate,
  vehicleType,
  setVehicleType,
  lat,
  setLat,
  lng,
  setLng,
  kecamatan,
  setKecamatan,
  kabupaten,
  setKabupaten,
  provinsi,
  setProvinsi,
  isDetectingGps,
  onDetectGps,
  submitting,
  onSubmit,
}: CourierProfileFormProps) {
  const [editingSection, setEditingSection] = useState<SectionKey>(null);

  const liveShippingSample = useMemo(() => {
    const sampleWeight = vehicleType === "Motor" ? 20 : 150;
    return calculateDeliveryCost(15, sampleWeight);
  }, [vehicleType]);

  const inputCls =
    "w-full px-4 py-2.5 bg-courier-surfacewhite border border-courier-hairline rounded-xl text-sm focus:outline-none focus:border-courier-primary focus:ring-1 focus:ring-courier-primary text-courier-textprimary";

  const editBtnCls =
    "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-courier-primary hover:opacity-90 text-white text-xs font-bold shadow-sm transition-all cursor-pointer";

  const handleSectionSubmit = async (e: React.FormEvent) => {
    await onSubmit(e);
    setEditingSection(null);
  };

  return (
    <div className="space-y-6">
      {/* 1. INFORMASI PRIBADI */}
      <form
        onSubmit={handleSectionSubmit}
        className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden shadow-sm"
      >
        <div className="bg-courier-warmbg/50 px-5 sm:px-6 py-4 border-b border-courier-hairline flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-courier-primary text-sm">
              Informasi Pribadi
            </h3>
            <p className="text-[11px] text-courier-textsecondary">
              Identitas dasar dan kontak aktif kurir.
            </p>
          </div>

          {editingSection === "personal" ? (
            <button
              type="button"
              onClick={() => setEditingSection(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-courier-hairline bg-white hover:bg-courier-warmbg text-xs font-bold text-courier-textsecondary transition-colors cursor-pointer"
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
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Nomor Telepon *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-courier-textsecondary mb-2">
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

              <div className="flex justify-end gap-2 pt-2 border-t border-courier-hairline">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-courier-textsecondary hover:bg-courier-warmbg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-courier-primary hover:opacity-90 text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{submitting ? "Menyimpan..." : "Simpan"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 text-sm">
              <div>
                <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                  Nama Lengkap
                </span>
                <span className="font-semibold text-courier-textprimary">
                  {fullName || "-"}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                  Nomor Telepon
                </span>
                <span className="font-semibold text-courier-textprimary font-tabular">
                  {phone || "-"}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                  Alamat Email
                </span>
                <span className="font-semibold text-courier-textprimary break-all">
                  {email || "-"}
                </span>
              </div>
            </div>
          )}
        </div>
      </form>

      {/* 2. DETAIL KENDARAAN ARMADA & TARIF ONGKIR */}
      <form
        onSubmit={handleSectionSubmit}
        className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden shadow-sm"
      >
        <div className="bg-courier-warmbg/50 px-5 sm:px-6 py-4 border-b border-courier-hairline flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-courier-primary text-sm">
              Detail Kendaraan Armada &amp; Skema Tarif Ongkir
            </h3>
            <p className="text-[11px] text-courier-textsecondary">
              Terhubung otomatis dengan kalkulator ongkir sistem.
            </p>
          </div>

          {editingSection === "vehicle" ? (
            <button
              type="button"
              onClick={() => setEditingSection(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-courier-hairline bg-white hover:bg-courier-warmbg text-xs font-bold text-courier-textsecondary transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditingSection("vehicle")}
              className={editBtnCls}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {editingSection === "vehicle" ? (
            <div className="space-y-5 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Jenis Kendaraan Armada *
                  </label>
                  <CustomVehicleDropdown
                    value={vehicleType}
                    onChange={setVehicleType}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Nama Perusahaan / Layanan *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Mis: Mandiri Trans"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Plat Nomor Kendaraan *
                  </label>
                  <input
                    type="text"
                    required
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    placeholder="B 1234 CD"
                    className={`${inputCls} font-tabular uppercase`}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-courier-hairline">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-courier-textsecondary hover:bg-courier-warmbg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-courier-primary hover:opacity-90 text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{submitting ? "Menyimpan..." : "Simpan"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-5 gap-x-6 text-sm">
              <div>
                <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                  Jenis Kendaraan
                </span>
                <span className="font-semibold text-courier-textprimary inline-flex items-center gap-1.5">
                  {vehicleType === "Motor" ? (
                    <MotorIcon className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <TruckIcon className="w-4 h-4 text-emerald-700" />
                  )}
                  {vehicleType}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                  Perusahaan / Layanan
                </span>
                <span className="font-semibold text-courier-textprimary">
                  {companyName || "-"}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                  Plat Nomor
                </span>
                <span className="font-bold text-courier-textprimary font-tabular uppercase">
                  {vehiclePlate || "-"}
                </span>
              </div>
            </div>
          )}

          {/* Live Ongkir Rate Breakdown Box (Selalu tampil rapi) */}
          <div className="bg-[#F9F8F6] border border-courier-hairline p-4 sm:p-5 rounded-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  {vehicleType === "Motor" ? (
                    <MotorIcon className="w-3.5 h-3.5" />
                  ) : (
                    <TruckIcon className="w-3.5 h-3.5" />
                  )}
                </div>
                <span className="text-xs sm:text-sm font-bold text-courier-primary">
                  {vehicleType === "Motor"
                    ? "Skema Tarif Ongkir Motor"
                    : "Skema Tarif Ongkir Mobil Pick-up"}
                </span>
              </div>
              <span className="text-[11px] font-medium text-courier-textsecondary">
                Kalkulator Otomatis Sistem
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
              <div className="bg-white p-3 rounded-lg border border-courier-hairline">
                <span className="text-[10px] text-courier-textsecondary font-bold block uppercase mb-0.5">
                  Tarif Dasar
                </span>
                <span className="font-extrabold text-courier-textprimary text-xs sm:text-sm">
                  {vehicleType === "Motor" ? "Rp 7.000" : "Rp 25.000 / armada"}
                </span>
              </div>

              <div className="bg-white p-3 rounded-lg border border-courier-hairline">
                <span className="text-[10px] text-courier-textsecondary font-bold block uppercase mb-0.5">
                  Tarif per KM
                </span>
                <span className="font-extrabold text-courier-textprimary text-xs sm:text-sm">
                  {vehicleType === "Motor" ? "Rp 2.000 / km" : "Rp 3.500 / km"}
                </span>
              </div>

              <div className="bg-white p-3 rounded-lg border border-courier-hairline">
                <span className="text-[10px] text-courier-textsecondary font-bold block uppercase mb-0.5">
                  Kapasitas Maksimal
                </span>
                <span className="font-extrabold text-courier-textprimary text-xs sm:text-sm">
                  {vehicleType === "Motor" ? "25 kg" : "700 kg / armada"}
                </span>
              </div>

              <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/40">
                <span className="text-[10px] text-emerald-800 font-bold block uppercase mb-0.5">
                  Simulasi 15 KM
                </span>
                <span className="font-extrabold text-emerald-700 text-xs sm:text-sm">
                  {liveShippingSample.deliveryCostDisplay} (
                  {formatRupiah(liveShippingSample.deliveryCostRaw)})
                </span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* 3. LOKASI PRESISI KURIR (GIS & GPS) */}
      <form
        onSubmit={handleSectionSubmit}
        className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden shadow-sm"
      >
        <div className="bg-courier-warmbg/50 px-5 sm:px-6 py-4 border-b border-courier-hairline flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-courier-primary text-sm">
              Lokasi Presisi Kurir (GIS &amp; GPS)
            </h3>
            <p className="text-[11px] text-courier-textsecondary">
              Digunakan Admin untuk menugaskan kurir terdekat dari lokasi
              Peternak.
            </p>
          </div>

          {editingSection === "location" ? (
            <button
              type="button"
              onClick={() => setEditingSection(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-courier-hairline bg-white hover:bg-courier-warmbg text-xs font-bold text-courier-textsecondary transition-colors cursor-pointer"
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
                  className="px-3.5 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 transition-colors shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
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

              {/* Peta GIS Interaktif */}
              <CourierLocationMapPicker
                lat={lat}
                lng={lng}
                onChange={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Latitude (Garis Lintang)
                  </label>
                  <input
                    type="text"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="-7.9839"
                    className={`${inputCls} font-tabular`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Longitude (Garis Bujur)
                  </label>
                  <input
                    type="text"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="112.6214"
                    className={`${inputCls} font-tabular`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Kecamatan
                  </label>
                  <input
                    type="text"
                    value={kecamatan}
                    onChange={(e) => setKecamatan(e.target.value)}
                    placeholder="Klojen"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Kota / Kabupaten
                  </label>
                  <input
                    type="text"
                    value={kabupaten}
                    onChange={(e) => setKabupaten(e.target.value)}
                    placeholder="Kota Malang"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-courier-textsecondary mb-2">
                    Provinsi
                  </label>
                  <input
                    type="text"
                    value={provinsi}
                    onChange={(e) => setProvinsi(e.target.value)}
                    placeholder="Jawa Timur"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-courier-hairline">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-courier-textsecondary hover:bg-courier-warmbg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-courier-primary hover:opacity-90 text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-60 cursor-pointer"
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
                  <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                    Latitude
                  </span>
                  <span className="font-semibold text-courier-textprimary font-tabular">
                    {lat || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                    Longitude
                  </span>
                  <span className="font-semibold text-courier-textprimary font-tabular">
                    {lng || "-"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-6 pt-3 border-t border-courier-hairline">
                <div>
                  <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                    Kecamatan
                  </span>
                  <span className="font-semibold text-courier-textprimary">
                    {kecamatan || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                    Kota / Kabupaten
                  </span>
                  <span className="font-semibold text-courier-textprimary">
                    {kabupaten || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-courier-textsecondary uppercase tracking-wider block mb-1">
                    Provinsi
                  </span>
                  <span className="font-semibold text-courier-textprimary">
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