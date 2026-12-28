export const PLATFORM_FEE_RATE = 0.05;

export interface DashboardStats {
  total_produk: number;
  pesanan_baru: number;
  total_terjual_kg: number | string;
  total_pendapatan: number | string;
  chart_data: Array<{ date: string; revenue: string | number }>;
}

export interface Order {
  id: string;
  order_number?: string;
  total_price: string | number;
  quantity_kg?: string | number;
  berat_kg?: string | number;
  status: string;
  created_at: string;
  items?: Array<{
    product?: { name: string; image_url?: string };
    quantity_kg?: string | number;
    berat_kg?: string | number;
  }>;
  product?: { name: string; image_url?: string };
}

export function formatRupiah(n: string | number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(n));
}

export function statusBadge(status: string) {
  switch (status) {
    case "menunggu_pembayaran":
      return { label: "Menunggu", cls: "bg-amber-100 text-amber-700" };
    case "dikonfirmasi":
      return { label: "Dikonfirmasi", cls: "bg-blue-100 text-blue-700" };
    case "dikirim":
      return { label: "Dikirim", cls: "bg-orange-100 text-orange-700" };
    case "selesai":
      return {
        label: "Selesai",
        cls: "bg-seller-primary-light text-seller-semgreen",
      };
    case "ditolak":
      return { label: "Ditolak", cls: "bg-red-100 text-red-700" };
    default:
      return { label: status, cls: "bg-[#EAE6E1] text-seller-textsecondary" };
  }
}

export function getLocalDateKey(dateInput: string | Date): string {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatShortRupiah(n: number) {
  if (n === 0) return "0";
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}M`;
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}Jt`;
  }
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}Rb`;
  return `${n}`;
}

export function buildChartBars(
  chartData: DashboardStats["chart_data"],
  totalRevInDB: number,
  timeRange: "7d" | "1m" | "1y",
  allOrders: Order[] = [],
) {
  const validOrders = allOrders.filter(
    (o) => o.status !== "ditolak" && o.status !== "dibatalkan",
  );

  let buckets: { label: string; value: number }[] = [];

  if (timeRange === "1m") {
    const now = new Date();
    const weekBuckets = [
      { label: "Minggu 1", value: 0 },
      { label: "Minggu 2", value: 0 },
      { label: "Minggu 3", value: 0 },
      { label: "Minggu 4", value: 0 },
    ];

    validOrders.forEach((o) => {
      const itemDate = new Date(o.created_at || "");
      if (!isNaN(itemDate.getTime())) {
        const diffDays = Math.floor(
          (now.getTime() - itemDate.getTime()) / (1000 * 3600 * 24),
        );
        if (diffDays >= 0 && diffDays < 28) {
          const weekIdx = Math.floor(diffDays / 7);
          if (weekIdx >= 0 && weekIdx < 4) {
            weekBuckets[3 - weekIdx].value += Number(o.total_price || 0);
          }
        }
      }
    });

    const weekSum = weekBuckets.reduce((acc, w) => acc + w.value, 0);
    if (totalRevInDB > 0 && weekSum < totalRevInDB) {
      const activeIdx = weekBuckets.findIndex((w) => w.value > 0);
      if (activeIdx >= 0) weekBuckets[activeIdx].value = totalRevInDB;
      else weekBuckets[3].value = totalRevInDB;
    }

    buckets = weekBuckets;
  } else if (timeRange === "1y") {
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "Mei",
      "Jun",
      "Jul",
      "Agu",
      "Sep",
      "Okt",
      "Nov",
      "Des",
    ];
    const currentMonth = new Date().getMonth();
    const monthBuckets: { label: string; monthIdx: number; value: number }[] =
      [];

    for (let i = 11; i >= 0; i--) {
      const mIdx = (currentMonth - i + 12) % 12;
      monthBuckets.push({ label: monthNames[mIdx], monthIdx: mIdx, value: 0 });
    }

    validOrders.forEach((o) => {
      const itemDate = new Date(o.created_at || "");
      if (!isNaN(itemDate.getTime())) {
        const itemMonth = itemDate.getMonth();
        const found = monthBuckets.find((m) => m.monthIdx === itemMonth);
        if (found) found.value += Number(o.total_price || 0);
      }
    });

    const hasOrderData = monthBuckets.some((m) => m.value > 0);
    if (!hasOrderData && chartData && chartData.length > 0) {
      chartData.forEach((item) => {
        const itemDate = new Date(item.date);
        if (!isNaN(itemDate.getTime())) {
          const itemMonth = itemDate.getMonth();
          const found = monthBuckets.find((m) => m.monthIdx === itemMonth);
          if (found) found.value += Number(item.revenue || 0);
        }
      });
    }

    const monthSum = monthBuckets.reduce((acc, m) => acc + m.value, 0);
    if (totalRevInDB > 0 && monthSum < totalRevInDB) {
      const activeIdx = monthBuckets.findIndex((m) => m.value > 0);
      if (activeIdx >= 0) monthBuckets[activeIdx].value = totalRevInDB;
      else monthBuckets[monthBuckets.length - 1].value = totalRevInDB;
    }

    buckets = monthBuckets.map((m) => ({ label: m.label, value: m.value }));
  } else {
    const days = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];
    const result: Array<{ label: string; value: number }> = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getLocalDateKey(d);

      let dayTotal = 0;
      validOrders.forEach((o) => {
        if (getLocalDateKey(o.created_at) === key) {
          dayTotal += Number(o.total_price || 0);
        }
      });

      if (dayTotal === 0 && chartData && chartData.length > 0) {
        const found = chartData.find(
          (c) => getLocalDateKey(c.date) === key || c.date === key,
        );
        if (found) dayTotal = Number(found.revenue || 0);
      }

      result.push({ label: days[d.getDay()], value: dayTotal });
    }

    buckets = result;
  }

  const peakVal = Math.max(...buckets.map((b) => b.value), 0);
  let yMax = 100000;
  if (peakVal > 100000) {
    yMax = Math.ceil((peakVal * 1.25) / 100000) * 100000;
  }

  const ySteps = [
    formatShortRupiah(yMax),
    formatShortRupiah(Math.round(yMax * 0.75)),
    formatShortRupiah(Math.round(yMax * 0.5)),
    formatShortRupiah(Math.round(yMax * 0.25)),
    "0",
  ];

  const bars = buckets.map((b) => ({
    ...b,
    pct:
      b.value > 0
        ? Math.min(Math.max(Math.round((b.value / yMax) * 100), 10), 90)
        : 0,
  }));

  return { bars, ySteps };
}