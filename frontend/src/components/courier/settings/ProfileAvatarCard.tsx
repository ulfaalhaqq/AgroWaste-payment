"use client";

import React from "react";
import { MapPin, ShieldCheck, Truck } from "lucide-react";

interface ProfileAvatarCardProps {
  fullName: string;
  companyName: string;
  vehicleType: string;
  vehiclePlate: string;
  kabupaten: string;
  kecamatan: string;
  is2FAEnabled: boolean;
  avatarUrl: string;
  avatarUploading: boolean;
  avatarDeleting: boolean;
  onUpload: (file: File) => void;
  onDelete: () => void;
}

export function ProfileAvatarCard({
  fullName,
  companyName,
  vehicleType,
  vehiclePlate,
  kabupaten,
  kecamatan,
  is2FAEnabled,
  avatarUrl,
  avatarUploading,
  avatarDeleting,
  onUpload,
  onDelete,
}: ProfileAvatarCardProps) {
  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    fullName,
  )}&background=2F5A28&color=fff&rounded=true`;

  const locationLabel = [kecamatan, kabupaten].filter(Boolean).join(", ");

  return (
    <div className="lg:col-span-4 lg:sticky lg:top-6 bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden shadow-sm">
      {/* Bagian Atas: Foto & Identitas */}
      <div className="p-6 sm:p-7 flex flex-col items-center text-center">
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full mb-5 relative group">
          <img
            src={avatarUrl || fallbackAvatar}
            alt={fullName}
            className="w-full h-full rounded-full object-cover border-4 border-courier-primary/10 shadow-md"
          />
          <label className="absolute inset-0 rounded-full flex flex-col items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-20">
            {avatarUploading ? (
              <svg
                className="animate-spin w-6 h-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            )}
            <span className="text-[10px] text-white font-bold mt-1">
              {avatarUploading ? "Mengupload..." : "Ganti Foto"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/gif"
              className="hidden"
              disabled={avatarUploading || avatarDeleting}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUpload(file);
              }}
            />
          </label>

          {avatarUrl && (
            <button
              type="button"
              onClick={onDelete}
              disabled={avatarDeleting || avatarUploading}
              title="Hapus foto profil"
              className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-md border-2 border-white z-30 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {avatarDeleting ? (
                <svg
                  className="animate-spin w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
            </button>
          )}
        </div>

        <h3 className="text-lg font-bold text-courier-textprimary">
          {fullName || "Kurir AgroWaste"}
        </h3>
        <p className="text-xs sm:text-sm text-courier-textsecondary mt-0.5">
          {companyName || "Mitra Logistik"}
        </p>
        <p className="text-[11px] text-courier-textsecondary/80 mt-2">
          Klik foto untuk mengubah
          {avatarUrl ? ", atau tekan tombol silang untuk menghapus" : ""}
        </p>
      </div>

      {/* Bagian Bawah: Ringkasan Akun & Armada */}
      <div className="border-t border-courier-hairline bg-courier-warmbg/35 divide-y divide-courier-hairline text-xs">
        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-courier-textsecondary">
            <Truck className="w-4 h-4 shrink-0" />
            Armada
          </span>
          <span className="font-bold text-courier-textprimary text-right truncate">
            {vehicleType}
            {vehiclePlate ? ` · ${vehiclePlate.toUpperCase()}` : ""}
          </span>
        </div>

        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-courier-textsecondary">
            <MapPin className="w-4 h-4 shrink-0" />
            Wilayah
          </span>
          <span className="font-bold text-courier-textprimary text-right truncate">
            {locationLabel || "Belum diatur"}
          </span>
        </div>

        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-courier-textsecondary">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Keamanan 2FA
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              is2FAEnabled
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {is2FAEnabled ? "Aktif" : "Nonaktif"}
          </span>
        </div>
      </div>
    </div>
  );
}