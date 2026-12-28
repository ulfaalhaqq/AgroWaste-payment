"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatRole, statusInfo, type AdminUser } from "./userTypes";

interface UserDetailModalProps {
  user: AdminUser | null;
  onClose: () => void;
  onRequestToggleSuspend: (user: AdminUser) => void;
}

export function UserDetailModal({
  user,
  onClose,
  onRequestToggleSuspend,
}: UserDetailModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!user || !mounted) return null;

  const role = formatRole(user.role);
  const status = statusInfo(user.is_suspended);
  const isSuspended = !!user.is_suspended;

  const joinedAt = new Date(user.created_at).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const rawSuspendedDate = user.suspended_at || user.updated_at;
  const suspendedAt = rawSuspendedDate
    ? new Date(rawSuspendedDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Tanggal tidak tercatat";

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-admin-hairline"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <h3 className="text-lg font-bold text-admin-textprimary">
            Detail Pengguna
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
            aria-label="Tutup detail pengguna"
          >
            ✕
          </button>
        </div>

        {/* Profile Summary */}
        <div className="flex items-center gap-4 pb-5 border-b border-admin-hairline/70">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.name}
              className="w-14 h-14 rounded-full object-cover border border-admin-hairline shrink-0"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="w-14 h-14 rounded-full border border-admin-hairline bg-admin-primary-light text-admin-primary flex items-center justify-center text-base font-bold shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <h4 className="text-base font-bold text-admin-textprimary truncate">
              {user.name}
            </h4>
            <p className="text-xs text-admin-textsecondary font-tabular truncate mb-2">
              {user.email}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-lg uppercase tracking-wider ${role.cls}`}
              >
                {role.label}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${status.cls}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                {status.label}
              </span>
            </div>
          </div>
        </div>

        {/* Detail Fields */}
        <div className="py-5 space-y-3 text-xs">
          <div className="flex justify-between gap-4">
            <span className="text-admin-textsecondary font-medium">
              ID Pengguna
            </span>
            <span className="text-admin-textprimary font-bold font-tabular text-right break-all">
              {user.id}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-admin-textsecondary font-medium">
              Bergabung Pada
            </span>
            <span className="text-admin-textprimary font-bold font-tabular text-right">
              {joinedAt}
            </span>
          </div>
          {isSuspended && (
            <div className="flex justify-between gap-4">
              <span className="text-admin-semred font-medium">
                Ditangguhkan Sejak
              </span>
              <span className="text-admin-semred font-bold font-tabular text-right">
                {suspendedAt}
              </span>
            </div>
          )}
          {user.peternak_profile?.nama_peternakan && (
            <div className="flex justify-between gap-4">
              <span className="text-admin-textsecondary font-medium">
                Nama Peternakan
              </span>
              <span className="text-admin-textprimary font-bold text-right">
                {user.peternak_profile.nama_peternakan}
              </span>
            </div>
          )}
          {user.peternak_profile?.badge && (
            <div className="flex justify-between gap-4">
              <span className="text-admin-textsecondary font-medium">
                Badge Peternak
              </span>
              <span className="text-admin-textprimary font-bold text-right">
                {user.peternak_profile.badge}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2.5 pt-4 border-t border-admin-hairline/70">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-200 cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestToggleSuspend(user);
            }}
            className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer transition-colors border ${
              isSuspended
                ? "bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                : "bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
            }`}
          >
            {isSuspended ? "Aktifkan Akun" : "Suspend Akun"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}