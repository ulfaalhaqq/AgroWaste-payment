"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useToast } from "@/components/admin/Toast";
import { apiFetch } from "@/lib/api";
import { ListingStatsGrid } from "@/components/admin/listings/ListingStatsGrid";
import { ListingFilterToolbar } from "@/components/admin/listings/ListingFilterToolbar";
import { ListingTable } from "@/components/admin/listings/ListingTable";
import {
  ListingDetailModal,
  ListingConfirmModal,
} from "@/components/admin/listings/ListingModals";
import {
  REJECTION_REASONS,
  mapProductToListing,
  type Listing,
  type PendingAction,
  type ProductApiItem,
  type SortOrder,
} from "@/components/admin/listings/listingTypes";

function AdminListingsContent() {
  const { showToast } = useToast();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvedToday, setApprovedToday] = useState(0);
  const [rejectedWeekly, setRejectedWeekly] = useState(0);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [categories, setCategories] = useState<string[]>([
    "Kotoran Padat",
    "Limbah Cair",
    "Limbah Olahan",
  ]);

  const [detailListing, setDetailListing] = useState<Listing | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [rejectionReason, setRejectionReason] = useState(REJECTION_REASONS[0]);

  const fetchListings = () => {
    setLoading(true);
    apiFetch("/admin/products")
      .then((r) =>
        r.ok
          ? r.json()
          : { data: [], meta: { approved_today: 0, rejected_weekly: 0 } },
      )
      .then((json) => {
        const all: ProductApiItem[] = json.data ?? [];
        const pending = all.filter((p) => p.status === "menunggu_review");
        setListings(pending.map(mapProductToListing));
        if (json.meta) {
          setApprovedToday(json.meta.approved_today ?? 0);
          setRejectedWeekly(json.meta.rejected_weekly ?? 0);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchListings();
    apiFetch("/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
          const catNames: string[] = json.data
            .map((c: { name?: string; slug?: string }) => {
              const raw = (c.name || c.slug || "").toLowerCase();
              if (raw.includes("pakan")) return null;
              if (raw.includes("cair")) return "Limbah Cair";
              if (raw.includes("olahan")) return "Limbah Olahan";
              if (raw.includes("padat") || raw.includes("kotoran"))
                return "Kotoran Padat";
              return c.name || "Lainnya";
            })
            .filter((name: string | null): name is string => Boolean(name));
          setCategories(Array.from(new Set(catNames)));
        }
      })
      .catch(() => {});
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = listings.filter((l) => {
      const matchCat = categoryFilter === "ALL" || l.category === categoryFilter;
      const matchSearch =
        !q ||
        l.title.toLowerCase().includes(q) ||
        l.seller.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [listings, categoryFilter, search, sortOrder]);

  const confirmApprove = async () => {
    if (!pendingAction || pendingAction.type !== "approve") return;
    const { listing } = pendingAction;
    try {
      const res = await apiFetch(`/admin/products/${listing.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: "aktif" }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setListings((prev) => prev.filter((l) => l.id !== listing.id));
        showToast(
          `"${listing.title}" disetujui dan dipublikasikan ke pasar.`,
          "success",
        );
        fetchListings();
      } else {
        showToast(json.message ?? "Gagal menyetujui listing.", "error");
      }
    } catch {
      showToast("Tidak dapat terhubung ke server.", "error");
    } finally {
      setPendingAction(null);
    }
  };

  const confirmReject = async () => {
    if (!pendingAction || pendingAction.type !== "reject") return;
    const { listing } = pendingAction;
    try {
      const res = await apiFetch(`/admin/products/${listing.id}/status`, {
        method: "PUT",
        body: JSON.stringify({
          status: "ditolak",
          rejection_reason: rejectionReason,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setListings((prev) => prev.filter((l) => l.id !== listing.id));
        showToast(`"${listing.title}" ditolak: ${rejectionReason}.`, "error");
        fetchListings();
      } else {
        showToast(json.message ?? "Gagal menolak listing.", "error");
      }
    } catch {
      showToast("Tidak dapat terhubung ke server.", "error");
    } finally {
      setPendingAction(null);
      setRejectionReason(REJECTION_REASONS[0]);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="space-y-1">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-admin-textprimary">
          Persetujuan Listing
        </h2>
        <p className="text-sm text-admin-textsecondary">
          Tinjau dan lakukan moderasi penawaran limbah tani yang diajukan oleh
          para penjual.
        </p>
      </div>

      <ListingStatsGrid
        pendingCount={listings.length}
        approvedToday={approvedToday}
        rejectedWeekly={rejectedWeekly}
      />

      <div className="bg-admin-surfacewhite border border-admin-hairline rounded-2xl overflow-hidden">
        <ListingFilterToolbar
          search={search}
          onSearchChange={setSearch}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          categories={categories}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          totalFiltered={visible.length}
        />

        <ListingTable
          listings={visible}
          totalCount={listings.length}
          loading={loading}
          hasSearch={Boolean(search.trim() || categoryFilter !== "ALL")}
          onViewDetail={(listing) => setDetailListing(listing)}
          onApprove={(listing) =>
            setPendingAction({ type: "approve", listing })
          }
          onReject={(listing) => setPendingAction({ type: "reject", listing })}
        />
      </div>

      <ListingDetailModal
        listing={detailListing}
        onClose={() => setDetailListing(null)}
        onApprove={(listing) => setPendingAction({ type: "approve", listing })}
        onReject={(listing) => setPendingAction({ type: "reject", listing })}
      />

      <ListingConfirmModal
        pendingAction={pendingAction}
        rejectionReason={rejectionReason}
        onRejectionReasonChange={setRejectionReason}
        onCancel={() => {
          setPendingAction(null);
          setRejectionReason(REJECTION_REASONS[0]);
        }}
        onConfirmApprove={confirmApprove}
        onConfirmReject={confirmReject}
      />
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-admin-textsecondary text-sm">
          Memuat data listing...
        </div>
      }
    >
      <AdminListingsContent />
    </Suspense>
  );
}