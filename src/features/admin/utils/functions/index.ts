import { AxiosError } from "axios";
import { Ban, Check, Download, Pencil, Trash2, UserCog, type LucideIcon } from "lucide-react";
import { describeApiFailure } from "@/lib/axios";
import type { AdminPhoto, AuditEntry, EventDevice, EventStats, UploadsPerHour } from "@/types/admin";
import type { UploadBucket, UploadUnit } from "../../interfaces";
import { CALM, HOUR_MS, MAX_CHART_DAYS } from "../constants";

/** `byStatus` overrides the generic copy where the admin needs a specific explanation. */
export const adminError = (error: unknown, byStatus: Record<number, string> = {}): string => {
  const status = error instanceof AxiosError ? error.response?.status : undefined;
  return (status !== undefined && byStatus[status]) || describeApiFailure(error);
};

export const formatDate = (iso: string | null): string =>
  iso ? new Date(iso).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" }) : "Sin fecha";

export const photoAlt = (photo: AdminPhoto): string =>
  `Foto de ${photo.userName ?? "un invitado"}, ${formatDate(photo.uploadedAt)}`;

export const formatDay = (iso: string): string => new Date(iso).toLocaleDateString("es", { day: "numeric" });

export const formatMonth = (iso: string): string =>
  new Date(iso).toLocaleDateString("es", { month: "short", year: "numeric" });

export const formatWeekdayTime = (iso: string): string =>
  new Date(iso).toLocaleString("es", { weekday: "long", hour: "2-digit", minute: "2-digit" });

export const formatBucket = (date: Date, unit: UploadUnit): string =>
  date.toLocaleString(
    "es",
    unit === "hour"
      ? { day: "numeric", month: "short", hour: "numeric" }
      : { day: "numeric", month: "short" },
  );

export const photoCountLabel = (count: number): string => (count === 1 ? "1 foto" : `${count} fotos`);

/** ISO instant to the local value a datetime-local input expects. */
export const toLocalInput = (iso: string | null): string => {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export const anonymousLabel = (guestUuid: string): string => `Anónimo ${guestUuid.slice(0, 8)}`;

export const deviceLabel = (device: EventDevice): string =>
  device.name ?? device.email ?? anonymousLabel(device.guestUuid);

export const statTotals = (stats: EventStats): [string, number][] => [
  ["Fotos", stats.total],
  ["Pendientes", stats.pending],
  ["Aprobadas", stats.approved],
  ["Rechazadas", stats.rejected],
  ["Borradas", stats.deleted],
];

/** Entrance for list items; the stagger is capped so long lists never feel slow. */
export const listItem = (index: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { ...CALM, delay: Math.min(index, 8) * 0.05 } },
});

export const actionIcon = (action: string): LucideIcon => {
  if (action.startsWith("ADMIN_")) return UserCog;
  if (action.startsWith("DEVICE_")) return Ban;
  if (action === "PHOTOS_EXPORTED") return Download;
  if (action === "PHOTO_APPROVED") return Check;
  if (action === "PHOTO_REJECTED" || action === "PHOTO_DELETED") return Trash2;
  return Pencil;
};

/** Photo ids mean nothing to a person; devices match the short id in the guest list. */
export const readableTarget = ({ action, target }: AuditEntry): string | null => {
  if (action.startsWith("ADMIN_")) return target;
  return action.startsWith("DEVICE_") && target ? anonymousLabel(target) : null;
};

/** Local-time buckets without gaps: hours for up to two days of uploads, otherwise the last 31 days. */
export const toUploadBuckets = (rows: UploadsPerHour[]): { unit: UploadUnit; buckets: UploadBucket[] } => {
  if (rows.length === 0) return { unit: "hour", buckets: [] };

  const first = new Date(rows[0].hour);
  const last = new Date(rows[rows.length - 1].hour);
  const unit = last.getTime() - first.getTime() < 48 * HOUR_MS ? "hour" : "day";
  const floor = (date: Date) => {
    const result = new Date(date);
    if (unit === "day") result.setHours(0, 0, 0, 0);
    return result;
  };

  const totals = new Map<number, number>();
  for (const row of rows) {
    const key = floor(new Date(row.hour)).getTime();
    totals.set(key, (totals.get(key) ?? 0) + row.uploads);
  }

  const buckets: UploadBucket[] = [];
  for (let cursor = floor(first); cursor <= last;) {
    buckets.push({ start: cursor, uploads: totals.get(cursor.getTime()) ?? 0 });
    const next = new Date(cursor);
    if (unit === "day") next.setDate(next.getDate() + 1);
    else next.setTime(next.getTime() + HOUR_MS);
    cursor = next;
  }
  return { unit, buckets: unit === "day" ? buckets.slice(-MAX_CHART_DAYS) : buckets };
};
