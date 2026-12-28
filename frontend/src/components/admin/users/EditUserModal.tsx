"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { apiFetch } from "@/lib/api";
import { formatRole, type AdminUser } from "./userTypes";

interface EditUserModalProps {
  user: AdminUser | null;
  onClose: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
}

export function EditUserModal({
  user,
  onClose,
  onSuccess,
  onError,
}: EditUserModalProps) {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone((user as AdminUser & { phone?: string | null }).phone || "");
    }
  }, [user]);

  if (!user || !mounted) return null;

  const role = formatRole(user.role);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await apiFetch(`/admin/users/${user.id}`, {
        method: "PUT",
        body: JSON.stringify({ name, email, phone: phone || null }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        onError(json.message || "Gagal memperbarui data pengguna.");
        return;
      }

      onSuccess();
      onClose();
    } catch {
      onError("Terjadi kesalahan koneksi saat memperbarui pengguna.");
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
            Edit Pengguna
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
            aria-label="Tutup modal edit"
          >
            ✕
          </button>
        </div>

        {/* Info Role Read-only */}
        <div className="mb-5 flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-admin-warmbg/60 border border-admin-hairline">
          <span className="text-[10px] font-bold text-admin-textsecondary uppercase tracking-wider">
            Peran Akun (Dikunci)
          </span>
          <span
            className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-lg uppercase tracking-wider ${role.cls}`}
          >
            {role.label}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-admin-textprimary uppercase tracking-wider mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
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
              placeholder="081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-admin-hairline text-xs focus:ring-2 focus:ring-admin-primary/20 focus:border-admin-primary outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-admin-hairline/60">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-200 cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-admin-primary text-white text-xs font-bold rounded-xl hover:bg-admin-primary/90 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}