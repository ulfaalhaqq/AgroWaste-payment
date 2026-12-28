"use client";

import React from "react";

interface DeleteAvatarModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SellerDeleteAvatarModal({
  isOpen,
  onCancel,
  onConfirm,
}: DeleteAvatarModalProps) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-seller-surfacewhite w-full max-w-sm rounded-3xl border border-seller-hairline overflow-hidden p-7 sm:p-8 text-center space-y-4 shadow-xl"
      >
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-seller-textprimary">
            Hapus Foto Profil?
          </h3>
          <p className="text-sm text-seller-textsecondary mt-2">
            Foto profil Anda akan dihapus dan diganti dengan avatar default.
          </p>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 bg-seller-warmbg hover:bg-seller-hairline text-seller-textprimary rounded-xl text-sm font-bold transition-colors border border-seller-hairline cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold transition-colors cursor-pointer"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SellerSuccessModal({ isOpen, onClose }: SuccessModalProps) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-seller-surfacewhite w-full max-w-sm rounded-3xl border border-seller-hairline overflow-hidden p-7 sm:p-8 text-center space-y-4 shadow-xl"
      >
        <div className="w-16 h-16 bg-emerald-100 text-[#33463B] rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-seller-textprimary">
            Berhasil Disimpan
          </h3>
          <p className="text-sm text-seller-textsecondary mt-2">
            Perubahan profil peternakan Anda telah berhasil diperbarui di server
            dan lokal.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-full mt-6 py-3 bg-[#33463B] hover:bg-[#25352c] text-white rounded-xl text-sm font-bold transition-colors cursor-pointer"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}