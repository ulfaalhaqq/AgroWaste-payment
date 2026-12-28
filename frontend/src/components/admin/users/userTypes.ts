export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  avatar_url?: string | null;
  is_suspended: boolean | number;
  created_at: string;
  updated_at?: string | null;
  suspended_at?: string | null;
  peternak_profile?: { nama_peternakan: string; badge?: string } | null;
}

export type RoleFilter = "ALL" | "peternak" | "pembeli" | "logistik";
export type StatusFilter = "ALL" | "active" | "suspended";
export type SortOrder = "newest" | "oldest";

export function formatRole(role: string) {
  switch (role) {
    case "peternak":
      return {
        label: "Peternak",
        cls: "bg-admin-semamber/10 text-admin-semamber",
      };
    case "pembeli":
      return { label: "Pembeli", cls: "bg-blue-50 text-blue-600" };
    case "admin":
      return { label: "Admin", cls: "bg-purple-50 text-purple-600" };
    case "logistik":
      return { label: "Logistik", cls: "bg-orange-50 text-orange-600" };
    default:
      return { label: role, cls: "bg-admin-warmbg text-admin-textsecondary" };
  }
}

export function statusInfo(isSuspended: boolean | number) {
  const suspended = !!isSuspended;
  return suspended
    ? {
        label: "Ditangguhkan",
        dot: "bg-admin-semred",
        cls: "bg-admin-semred/10 text-admin-semred",
      }
    : {
        label: "Aktif",
        dot: "bg-admin-semgreen",
        cls: "bg-admin-semgreen/10 text-admin-semgreen",
      };
}