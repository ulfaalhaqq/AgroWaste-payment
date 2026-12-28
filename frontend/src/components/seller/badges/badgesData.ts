export interface BadgeItem {
  id: string;
  name: string;
  target: number;
  description: string;
  image: string;
  gradient: string;
  tier: string;
}

export const SELLER_BADGES: BadgeItem[] = [
  {
    id: "peternak_hijau",
    name: "Peternak Hijau",
    target: 100,
    description:
      "Kelola 100 kg limbah organik untuk mendukung ekonomi sirkular.",
    image: "/images/badges/petani_hijau.png",
    gradient: "from-emerald-400 to-emerald-600",
    tier: "Pioneer Hijau",
  },
  {
    id: "agen_iklim",
    name: "Agen Iklim",
    target: 500,
    description:
      "Olah 500 kg limbah organik untuk meminimalkan dampak pemanasan global.",
    image: "/images/badges/agen_iklim.png",
    gradient: "from-blue-400 to-blue-600",
    tier: "Pembela Atmosfer",
  },
  {
    id: "pahlawan_bumi",
    name: "Pahlawan Bumi",
    target: 1000,
    description:
      "Selamatkan 1.000 kg limbah untuk memulihkan kesuburan tanah daerah setempat.",
    image: "/images/badges/pahlawan_bumi.png",
    gradient: "from-amber-400 to-amber-600",
    tier: "Pelindung Ekosistem",
  },
  {
    id: "alkemis_limbah",
    name: "Master Alkemis",
    target: 5000,
    description:
      "Daur ulang 5.000 kg limbah organik menjadi berkah pertanian berkelanjutan.",
    image: "/images/badges/alkemis_limbah.png",
    gradient: "from-amber-400 to-yellow-500",
    tier: "Dewa Sirkular",
  },
];

export function calculateImpactStats(totalSoldKg: number) {
  const carbonKg = totalSoldKg * 0.98;
  const carbonText =
    carbonKg >= 1000
      ? `${(carbonKg / 1000).toFixed(1)} Ton`
      : `${carbonKg.toFixed(0)} kg`;

  // Konversi US EPA dari ImpactCalculator: Math.ceil(volume * 0.0108)
  const treesPlanted = Math.ceil(totalSoldKg * 0.0108);

  return { carbonKg, carbonText, treesPlanted };
}