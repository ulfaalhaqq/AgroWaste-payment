"use client";

import React, { useEffect, useState } from "react";
import { formatRole, statusInfo, type AdminUser } from "./userTypes";

interface UserTableProps {
  users: AdminUser[];
  totalCount: number;
  loading: boolean;
  suspendingId: string | null;
  onViewUser: (user: AdminUser) => void;
  onEditUser: (user: AdminUser) => void;
  onRequestToggleSuspend: (user: AdminUser) => void;
}

const PAGE_SIZE = 10;

export function UserTable({
  users,
  totalCount,
  loading,
  suspendingId,
  onViewUser,
  onEditUser,
  onRequestToggleSuspend,
}: UserTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));

  // Reset ke halaman 1 jika jumlah data berubah akibat filter/pencarian
  useEffect(() => {
    setCurrentPage(1);
  }, [users.length]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedUsers = users.slice(startIndex, startIndex + PAGE_SIZE);
  const endIndex = Math.min(startIndex + PAGE_SIZE, users.length);

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left border-collapse">
          <thead>
            <tr className="border-b border-admin-hairline bg-[#F9F8F6] text-[10px] font-bold text-admin-textsecondary uppercase tracking-wider">
              <th className="pl-6 pr-3 py-3.5 w-14">No</th>
              <th className="px-4 py-3.5">Nama Lengkap / Akun</th>
              <th className="px-4 py-3.5">Peran</th>
              <th className="px-4 py-3.5">Status Akun</th>
              <th className="px-4 py-3.5">Bergabung Pada</th>
              <th className="px-6 py-3.5 text-center w-48">Opsi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-hairline">
            {loading && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-admin-textsecondary text-sm animate-pulse"
                >
                  Memuat data pengguna...
                </td>
              </tr>
            )}

            {!loading && paginatedUsers.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-admin-textsecondary text-sm"
                >
                  Tidak ada pengguna yang sesuai dengan filter.
                </td>
              </tr>
            )}

            {!loading &&
              paginatedUsers.map((user, index) => {
                const role = formatRole(user.role);
                const status = statusInfo(user.is_suspended);
                const rowNumber = startIndex + index + 1;
                const joinedAt = new Date(user.created_at).toLocaleDateString(
                  "id-ID",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  },
                );
                const initials = user.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <tr
                    key={user.id}
                    className="hover:bg-admin-warmbg/40 transition-colors group"
                  >
                    <td className="pl-6 pr-3 py-4 text-xs font-bold text-admin-textsecondary font-tabular">
                      {rowNumber}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3.5">
                        {user.avatar_url ? (
                          <img
                            src={user.avatar_url}
                            alt={user.name}
                            className="w-9 h-9 rounded-full object-cover border border-admin-hairline shrink-0"
                            onError={(e) => {
                              (
                                e.currentTarget as HTMLImageElement
                              ).style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full border border-admin-hairline bg-admin-primary-light text-admin-primary flex items-center justify-center text-xs font-bold shrink-0">
                            {initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-admin-textprimary truncate">
                            {user.name}
                          </div>
                          <span className="text-xs text-admin-textsecondary font-tabular truncate block">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-block px-2.5 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider ${role.cls}`}
                      >
                        {role.label}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${status.cls}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${status.dot}`}
                        />
                        {status.label}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-xs sm:text-sm text-admin-textsecondary font-tabular font-medium whitespace-nowrap">
                      {joinedAt}
                    </td>

                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewUser(user)}
                          title="Lihat detail pengguna"
                          aria-label={`Lihat detail ${user.name}`}
                          className="p-1.5 rounded-lg border border-black/10 bg-white text-admin-textsecondary hover:text-admin-primary hover:border-admin-primary/30 hover:bg-admin-primary-light/50 transition-colors cursor-pointer"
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
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditUser(user)}
                          title="Edit pengguna"
                          aria-label={`Edit ${user.name}`}
                          className="p-1.5 rounded-lg border border-black/10 bg-white text-admin-textsecondary hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors cursor-pointer"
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
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRequestToggleSuspend(user)}
                          disabled={suspendingId === user.id}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer disabled:opacity-50 ${
                            user.is_suspended
                              ? "bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                              : "bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                          }`}
                        >
                          {suspendingId === user.id
                            ? "..."
                            : user.is_suspended
                              ? "Aktifkan"
                              : "Suspend"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Footer Info & Paginasi */}
      <div className="px-6 py-4 border-t border-admin-hairline bg-admin-surfacewhite flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-admin-textsecondary font-medium font-tabular">
          Menampilkan{" "}
          <span className="text-admin-textprimary font-bold">
            {users.length === 0 ? 0 : `${startIndex + 1}–${endIndex}`}
          </span>{" "}
          dari{" "}
          <span className="text-admin-textprimary font-bold">{totalCount}</span>{" "}
          pengguna
        </span>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-admin-hairline bg-white text-admin-textprimary hover:bg-admin-warmbg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Sebelumnya
            </button>

            <span className="px-2.5 text-xs font-bold text-admin-textprimary font-tabular">
              Halaman {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-admin-hairline bg-white text-admin-textprimary hover:bg-admin-warmbg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Selanjutnya
            </button>
          </div>
        )}
      </div>
    </>
  );
}