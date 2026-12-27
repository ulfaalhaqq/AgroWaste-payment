"use client";

import React from "react";

interface CourierSecurityTabProps {
  is2FAEnabled: boolean;
  onPasswordSuccess: () => void;
  onToggle2FA: () => void;
}

export function CourierSecurityTab({
  is2FAEnabled,
  onPasswordSuccess,
  onToggle2FA,
}: CourierSecurityTabProps) {
  const inputCls =
    "w-full px-4 py-2.5 bg-courier-surfacewhite border border-courier-hairline rounded-xl text-sm focus:outline-none focus:border-courier-primary focus:ring-1 focus:ring-courier-primary text-courier-textprimary";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Ubah Kata Sandi */}
      <div className="bg-courier-surfacewhite border border-courier-hairline rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-courier-warmbg/50 px-5 sm:px-6 py-4 border-b border-courier-hairline">
          <h3 className="font-bold text-courier-primary text-sm">
            Ubah Kata Sandi
          </h3>
          <p className="text-[11px] text-courier-textsecondary">
            Gunakan kombinasi kata sandi yang kuat agar akun kurir tetap aman.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onPasswordSuccess();
            (e.target as HTMLFormElement).reset();
          }}
          className="p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-courier-textsecondary mb-1.5">
                Kata Sandi Sekarang
              </label>
              <input type="password" required className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-bold text-courier-textsecondary mb-1.5">
                Kata Sandi Baru
              </label>
              <input type="password" required className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-bold text-courier-textsecondary mb-1.5">
                Ulangi Sandi Baru
              </label>
              <input type="password" required className={inputCls} />
            </div>
          </div>
          <div className="flex justify-end pt-2 border-t border-courier-hairline">
            <button
              type="submit"
              className="px-6 py-2.5 bg-courier-primary hover:bg-green-800 text-white font-bold text-xs rounded-xl shadow-md shadow-courier-primary/20 transition-all cursor-pointer"
            >
              Perbarui Sandi
            </button>
          </div>
        </form>
      </div>

      {/* 2FA Section */}
      <div className="bg-courier-surfacewhite border border-courier-hairline p-5 sm:p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-courier-textprimary flex items-center gap-2 mb-1">
            Autentikasi Dua Langkah (2FA)
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md font-tabular uppercase tracking-wider ${
                is2FAEnabled
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {is2FAEnabled ? "AKTIF" : "NONAKTIF"}
            </span>
          </h3>
          <p className="text-xs text-courier-textsecondary">
            Tambahkan perlindungan ekstra dengan meminta verifikasi kode OTP
            saat Anda masuk ke akun kurir.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle2FA}
          className="px-4 py-2 bg-courier-warmbg hover:bg-courier-hairline text-courier-textprimary font-bold text-xs rounded-xl transition-all shrink-0 border border-courier-hairline cursor-pointer"
        >
          {is2FAEnabled ? "Nonaktifkan 2FA" : "Aktifkan 2FA (Scan QR)"}
        </button>
      </div>
    </div>
  );
}