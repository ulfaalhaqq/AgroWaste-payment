import { Shipment } from "@/types/shipment";

export const MAX_ACTIVE_TASKS_PREVIEW = 5;

const COMPLETED_STATUSES = ["terkirim", "selesai"];
const IN_TRANSIT_STATUSES = ["dalam_perjalanan", "sedang_berjalan"];

export const isCompletedShipment = (status: string): boolean =>
  COMPLETED_STATUSES.includes(status);

export const isInTransitShipment = (status: string): boolean =>
  IN_TRANSIT_STATUSES.includes(status);

export const isScheduledShipment = (status: string): boolean =>
  status === "dijadwalkan";

export function formatTodayIndo(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getShipmentDashboardMetrics(shipments: Shipment[]) {
  const activeTasks = [...shipments]
    .filter((s) => !isCompletedShipment(s.status))
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

  return {
    totalCount: shipments.length,
    successCount: shipments.filter((s) => isCompletedShipment(s.status)).length,
    activeRoutesCount: shipments.filter((s) => isInTransitShipment(s.status))
      .length,
    scheduledCount: shipments.filter((s) => isScheduledShipment(s.status))
      .length,
    allActiveTasks: activeTasks,
    latestFiveTasks: activeTasks.slice(0, MAX_ACTIVE_TASKS_PREVIEW),
  };
}