"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { AdminUser } from "./userTypes";

interface ConfirmActionModalProps {
  user: AdminUser | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmActionModal({
  user,
  loading,
  onClose,
  onConfirm,
}: ConfirmActionModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!user || !mounted) return null;

  const isSuspended = !!user.is_suspended;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-admin-hairline"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 mb-4">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isSuspended
                ? "bg-green-50 text-green-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              {isSuspended ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                />
              )}
            </svg>
          </div>
          <div>
            <h3 className="text-base font-bold text-admin-textprimary">
              {isSuspended ? "Aktifkan Akun Pengguna?" : "Tangguhkan Akun?"}
            </h3>
            <p className="text-xs text-admin-textsecondary mt-1 leading-relaxed">
              {isSuspended ? (
                <>
                  Akun{" "}
                  <span className="font-bold text-admin-textprimary">
                    {user.name}
                  </span>{" "}
                  akan diaktifkan kembali dan dapat menggunakan platform seperti
                  biasa.
                </>
              ) : (
                <>
                  Akun{" "}
                  <span className="font-bold text-admin-textprimary">
                    {user.name}
                  </span>{" "}
                  ({user.email}) akan ditangguhkan sementara.
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-admin-hairline/60">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-200 cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50 transition-colors ${
              isSuspended
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {loading
              ? "Memproses..."
              : isSuspended
                ? "Ya, Aktifkan"
                : "Ya, Suspend"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}