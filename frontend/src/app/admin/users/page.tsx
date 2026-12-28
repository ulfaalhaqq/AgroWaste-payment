"use client";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { UserStatsGrid } from "@/components/admin/users/UserStatsGrid";
import { UserFilterToolbar } from "@/components/admin/users/UserFilterToolbar";
import { UserTable } from "@/components/admin/users/UserTable";
import { CreateCourierModal } from "@/components/admin/users/CreateCourierModal";
import { ConfirmActionModal } from "@/components/admin/users/ConfirmActionModal";
import { UserDetailModal } from "@/components/admin/users/UserDetailModal";
import { EditUserModal } from "@/components/admin/users/EditUserModal";
import type {
  AdminUser,
  RoleFilter,
  StatusFilter,
  SortOrder,
} from "@/components/admin/users/userTypes";

function AdminUserManagementContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlRole = (searchParams.get("role") || "ALL") as RoleFilter;
  const urlSearch = searchParams.get("search") || "";

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [search, setSearch] = useState("");
  const [suspendingId, setSuspendingId] = useState<string | null>(null);
  const [viewingUser, setViewingUser] = useState<AdminUser | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [confirmUser, setConfirmUser] = useState<AdminUser | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isCourierModalOpen, setIsCourierModalOpen] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    apiFetch("/admin/users")
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((json) => {
        const nonAdminUsers = (json.data ?? []).filter(
          (u: AdminUser) => u.role !== "admin",
        );
        setUsers(nonAdminUsers);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const validRoles: RoleFilter[] = ["ALL", "peternak", "pembeli", "logistik"];
    setRoleFilter(validRoles.includes(urlRole) ? urlRole : "ALL");
    setSearch(urlSearch);
  }, [urlRole, urlSearch]);

  const handleRoleChange = (nextRole: RoleFilter) => {
    setRoleFilter(nextRole);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (nextRole !== "ALL") params.set("role", nextRole);
    const queryStr = params.toString();
    router.push(queryStr ? `/admin/users?${queryStr}` : "/admin/users");
  };

  const handleConfirmToggleSuspend = async () => {
    if (!confirmUser) return;
    setSuspendingId(confirmUser.id);
    setActionError(null);
    try {
      const res = await apiFetch(`/admin/users/${confirmUser.id}/suspend`, {
        method: "PUT",
      });
      if (res.ok) {
        fetchUsers();
        setConfirmUser(null);
      } else {
        setActionError("Gagal memperbarui status pengguna.");
      }
    } catch {
      setActionError("Terjadi kesalahan jaringan.");
    } finally {
      setSuspendingId(null);
    }
  };

  const visible = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const filtered = users.filter((u) => {
      const matchRole = roleFilter === "ALL" || u.role === roleFilter;
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "active" && !u.is_suspended) ||
        (statusFilter === "suspended" && !!u.is_suspended);
      const matchSearch =
        !keyword ||
        u.name.toLowerCase().includes(keyword) ||
        u.email.toLowerCase().includes(keyword);
      return matchRole && matchStatus && matchSearch;
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [users, roleFilter, statusFilter, search, sortOrder]);

  const totalActive = useMemo(() => users.length, [users]);
  const totalPeternak = useMemo(
    () => users.filter((u) => u.role === "peternak").length,
    [users],
  );
  const totalPembeli = useMemo(
    () => users.filter((u) => u.role === "pembeli").length,
    [users],
  );
  const totalLogistik = useMemo(
    () => users.filter((u) => u.role === "logistik").length,
    [users],
  );

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-admin-textprimary mb-1">
            Manajemen Pengguna
          </h2>
          <p className="text-sm text-admin-textsecondary">
            Kelola data seluruh pelaku ekosistem AgroWaste.
          </p>
        </div>
        <button
          onClick={() => setIsCourierModalOpen(true)}
          className="px-4 py-2.5 bg-admin-primary text-white text-xs font-bold rounded-xl hover:bg-admin-primary/90 transition-all shadow-sm flex items-center gap-2 self-start sm:self-auto cursor-pointer"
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Buat Akun Kurir
        </button>
      </div>

      {actionError && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold flex justify-between items-center animate-fade-in">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="underline">
            Tutup
          </button>
        </div>
      )}

      {/* Row 1: KPI Stats Proporsional */}
      <UserStatsGrid
        loading={loading}
        totalActive={totalActive}
        totalPeternak={totalPeternak}
        totalPembeli={totalPembeli}
        totalLogistik={totalLogistik}
      />

      {/* Row 2: Tabel & Filter */}
      <div className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl overflow-hidden">
        <UserFilterToolbar
          search={search}
          onSearchChange={setSearch}
          roleFilter={roleFilter}
          onRoleChange={handleRoleChange}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          totalFiltered={visible.length}
        />

        <UserTable
          users={visible}
          totalCount={users.length}
          loading={loading}
          suspendingId={suspendingId}
          onViewUser={(user) => setViewingUser(user)}
          onEditUser={(user) => setEditingUser(user)}
          onRequestToggleSuspend={(user) => setConfirmUser(user)}
        />
      </div>

      <CreateCourierModal
        isOpen={isCourierModalOpen}
        onClose={() => setIsCourierModalOpen(false)}
        onSuccess={() => {
          setActionError(null);
          fetchUsers();
        }}
        onError={(msg) => setActionError(msg)}
      />

      <UserDetailModal
        user={viewingUser}
        onClose={() => setViewingUser(null)}
        onRequestToggleSuspend={(user) => setConfirmUser(user)}
      />

      <EditUserModal
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSuccess={() => {
          setActionError(null);
          fetchUsers();
        }}
        onError={(msg) => setActionError(msg)}
      />

      <ConfirmActionModal
        user={confirmUser}
        loading={!!confirmUser && suspendingId === confirmUser.id}
        onClose={() => setConfirmUser(null)}
        onConfirm={handleConfirmToggleSuspend}
      />
    </div>
  );
}

export default function AdminUserManagement() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-admin-textsecondary text-sm">
          Memuat data pengguna...
        </div>
      }
    >
      <AdminUserManagementContent />
    </Suspense>
  );
}