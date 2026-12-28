"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
  calculateImpactStats,
  SELLER_BADGES,
} from "@/components/seller/badges/badgesData";
import { ImpactStatsCards } from "@/components/seller/badges/ImpactStatsCards";
import { BadgeCard } from "@/components/seller/badges/BadgeCard";

interface UserProfile {
  name: string;
  peternak_profile?: {
    total_sold_kg: string | number;
    badge: string;
  };
}

export default function BadgesPage() {
  const [totalSold, setTotalSold] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && json?.data) {
          const user = json.data as UserProfile;
          const sold = Number(user.peternak_profile?.total_sold_kg || 0);
          setTotalSold(sold);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const { carbonText, treesPlanted } = calculateImpactStats(totalSold);

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-seller-textprimary mb-1">
          Galeri Lencana Dampak
        </h2>
        <p className="text-sm text-seller-textsecondary">
          Pantau kontribusimu untuk ekonomi sirkular. Dapatkan lencana dengan
          mengolah limbah, memperbaiki tanah, serta reduksi emisi metana (CO₂e).
        </p>
      </div>

      {/* Top Cards */}
      <ImpactStatsCards
        totalSold={totalSold}
        treesPlanted={treesPlanted}
        carbonText={carbonText}
        loading={loading}
      />

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SELLER_BADGES.map((badge) => (
          <BadgeCard key={badge.id} badge={badge} totalSold={totalSold} />
        ))}
      </div>
    </div>
  );
}