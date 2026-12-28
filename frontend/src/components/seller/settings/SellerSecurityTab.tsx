"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface SellerSecurityTabProps {
  is2FAEnabled: boolean;
  passwordSubmitting: boolean;
  passwordError: string | null;
  passwordSuccess: string | null;
  onSavePassword: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => Promise<boolean>;
  onToggle2FA: () => void;
}

export function SellerSecurityTab({
  is2FAEnabled,
  passwordSubmitting,
  passwordError,
  passwordSuccess,
  onSavePassword,
  onToggle2FA,
}: SellerSecurityTabProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const inputCls =
    "w-full pl-3.5 pr-10 py-2.5 bg-seller-surfacewhite border border-seller-hairline rounded-xl text-sm focus:outline-none focus:border-[#33463B] focus:ring-1 focus:ring-[#33463B] text-seller-textprimary [&::-ms-reveal]:hidden [&::-ms-clear]:hidden";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSavePassword(
      currentPassword,
      newPassword,
      confirmPassword,
    );
    if (ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Ubah Kata Sandi */}
      <div className="bg-seller-surfacewhite border border-seller-hairline rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-seller-warmbg/50 px-5 sm:px-6 py-4 border-b border-seller-hairline">
          <h3 className="font-bold text-[#33463B] text-sm">Ubah Kata Sandi</h3>
          <p className="text-[11px] text-seller-textsecondary">
            Gunakan kombinasi kata sandi yang kuat agar akun peternakan tetap
            aman.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {passwordError && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold">
              {passwordError}
            </div>
          )}
          {passwordSuccess && (
            <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-semibold">
              {passwordSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                Kata Sandi Sekarang
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  autoComplete="new-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
                >
                  {showCurrent ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
                >
                  {showNew ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-seller-textsecondary mb-1.5">
                Ulangi Sandi Baru
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-seller-textsecondary hover:text-seller-textprimary cursor-pointer"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-seller-hairline">
            <button
              type="submit"
              disabled={passwordSubmitting}
              className="px-6 py-2.5 bg-[#33463B] hover:bg-[#25352c] text-white font-bold text-xs rounded-xl shadow-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              {passwordSubmitting ? "Menyimpan..." : "Perbarui Sandi"}
            </button>
          </div>
        </form>
      </div>

      {/* 2FA Section */}
      <div className="bg-seller-surfacewhite border border-seller-hairline p-5 sm:p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-seller-textprimary flex items-center gap-2 mb-1">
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
          <p className="text-xs text-seller-textsecondary">
            Tambahkan lapisan keamanan ekstra saat masuk ke akun toko peternakan
            Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle2FA}
          className="px-4 py-2 bg-seller-warmbg hover:bg-seller-hairline text-seller-textprimary font-bold text-xs rounded-xl transition-all shrink-0 border border-seller-hairline cursor-pointer"
        >
          {is2FAEnabled ? "Nonaktifkan 2FA" : "Aktifkan 2FA (Scan QR)"}
        </button>
      </div>
    </div>
  );
}