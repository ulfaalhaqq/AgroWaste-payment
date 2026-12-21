import { Shipment } from "@/types/shipment";
import { calculateDeliveryCost, calculateDistanceKm } from "@/lib/location";

export const DEFAULT_MALANG_COORDS: [number, number] = [-7.9839, 112.6214];

export function formatRupiah(value: string | number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value));
}

export function formatShipmentDate(dateStr: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

export function extractShipmentCoordinates(
  shipment: Shipment,
  fallbackDropoffOffset: [number, number] = [0.015, 0.025],
) {
  let pickupLat = DEFAULT_MALANG_COORDS[0];
  let pickupLng = DEFAULT_MALANG_COORDS[1];

  const peternakProfile = shipment.order?.peternak?.peternak_profile;
  if (peternakProfile?.lat && peternakProfile?.lng) {
    pickupLat = Number(peternakProfile.lat);
    pickupLng = Number(peternakProfile.lng);
  }

  let dropoffLat = pickupLat + fallbackDropoffOffset[0];
  let dropoffLng = pickupLng + fallbackDropoffOffset[1];

  const alamat = shipment.order?.alamat_pengiriman || "";
  const gisMatch = alamat.match(
    /\[Titik GIS:\s*(-?\d+\.\d+),\s*(-?\d+\.\d+)\]/i,
  );
  if (gisMatch) {
    dropoffLat = Number(gisMatch[1]);
    dropoffLng = Number(gisMatch[2]);
  }

  return { pickupLat, pickupLng, dropoffLat, dropoffLng };
}

export function getOrderShippingCost(shipment: Shipment): number {
  const order = shipment.order;
  if (!order) return 24500;

  let weightKg = 5;
  if (order.quantity_kg) {
    weightKg = Number(order.quantity_kg) || 5;
  } else if (order.order_items && order.order_items.length > 0) {
    const sum = order.order_items.reduce(
      (acc, item) => acc + (Number(item.quantity_kg) || 0),
      0,
    );
    if (sum > 0) weightKg = sum;
  }

  const { pickupLat, pickupLng, dropoffLat, dropoffLng } =
    extractShipmentCoordinates(shipment, [-0.015, -0.025]);

  const distance = calculateDistanceKm(
    pickupLat,
    pickupLng,
    dropoffLat,
    dropoffLng,
  );
  return calculateDeliveryCost(distance, weightKg).deliveryCostRaw;
}

export function getStatusBadge(status: string) {
  switch (status) {
    case "dijadwalkan":
      return {
        label: "Dijadwalkan",
        cls: "bg-blue-100 text-blue-800 font-semibold border border-blue-200",
      };
    case "sedang_berjalan":
    case "dalam_perjalanan":
    case "dikirim":
      return {
        label: "Sedang Berjalan",
        cls: "bg-amber-100 text-amber-800 font-semibold border border-amber-300",
      };
    case "selesai":
    case "terkirim":
      return {
        label: "Selesai",
        cls: "bg-green-100 text-green-800 font-semibold border border-green-300",
      };
    default:
      return { label: status, cls: "bg-[#EAE6E1] text-[#555555]" };
  }
}

export const isOngoingStatus = (status: string) =>
  ["sedang_berjalan", "dalam_perjalanan", "dikirim"].includes(status);

export const isCompletedStatus = (status: string) =>
  ["selesai", "terkirim"].includes(status);

export function buildBuyerWhatsAppUrl(shipment: Shipment): string | null {
  const buyerPhone = shipment.order?.user?.phone;
  if (!buyerPhone) return null;

  const buyerName = shipment.order?.user?.name || "Pembeli";
  const orderNum =
    shipment.order?.order_number || shipment.id.substring(0, 8).toUpperCase();

  const cleaned = buyerPhone.replace(/\D/g, "");
  const waNumber = cleaned.startsWith("0")
    ? `62${cleaned.slice(1)}`
    : cleaned.startsWith("62")
      ? cleaned
      : `62${cleaned}`;

  const waMsg = encodeURIComponent(
    `Halo ${buyerName}, saya kurir AgroWaste yang bertugas mengantarkan pesanan Anda (No. ${orderNum}). Paket menuju tujuan`,
  );

  return `https://wa.me/${waNumber}?text=${waMsg}`;
}