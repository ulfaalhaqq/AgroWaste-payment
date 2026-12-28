"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { apiFetch } from "@/lib/api";

interface CreateCourierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
}

export function CreateCourierModal({
  isOpen,
  onClose,
  onSuccess,
  onError,
}: CreateCourierModalProps) {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await apiFetch("/admin/couriers", {
        method: "POST",
        body: JSON.stringify({ name, email, phone, password }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        onError(json.message || "Gagal membuat akun kurir.");
        setSubmitting(false);
        return;
      }

      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      onSuccess();
      onClose();
    } catch {
      onError("Terjadi kesalahan koneksi saat membuat akun kurir.");
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-admin-hairline"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-admin-textprimary">
            Buat Akun Kurir Baru
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
        <p className="text-xs text-admin-textsecondary mb-6 leading-relaxed">
          Akun kurir ini memiliki hak istimewa khusus untuk menangani pengiriman
          barang di platform AgroWaste.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-admin-textprimary uppercase tracking-wider mb-1">
              Nama Lengkap Kurir
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Budi Santoso"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-admin-hairline text-xs focus:ring-2 focus:ring-admin-primary/20 focus:border-admin-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-admin-textprimary uppercase tracking-wider mb-1">
              Alamat Email
            </label>
            <input
              type="email"
              required
              placeholder="kurir@agrowaste.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-admin-hairline text-xs focus:ring-2 focus:ring-admin-primary/20 focus:border-admin-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-admin-textprimary uppercase tracking-wider mb-1">
              Nomor WhatsApp / Telepon
            </label>
            <input
              type="tel"
              required
              placeholder="081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-admin-hairline text-xs focus:ring-2 focus:ring-admin-primary/20 focus:border-admin-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-admin-textprimary uppercase tracking-wider mb-1">
              Kata Sandi (Password)
            </label>
            <input
              type="password"
              required
              minLength={8}
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-admin-hairline text-xs focus:ring-2 focus:ring-admin-primary/20 focus:border-admin-primary outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-admin-hairline/60">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-200 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-admin-primary text-white text-xs font-bold rounded-xl hover:bg-admin-primary/90 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Membuat..." : "Buat Akun Kurir"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}