import { AxiosError } from "axios";
import { Ban, Check, Download, KeyRound, Pencil, Power, Trash2, UserCog, type LucideIcon } from "lucide-react";
import { describeApiFailure } from "@/lib/axios";
import type { AdminEvent, AdminPhoto, AuditEntry, EventDevice, EventStats, UploadsPerHour } from "@/types/admin";
import type { UploadBucket, UploadUnit } from "../../interfaces";
import {
  CALM,
  EVENT_STATE_LABEL,
  HOUR_MS,
  MAX_AXIS_LABELS,
  MAX_CHART_DAYS,
  MODERATION_LABEL,
  URL_REFRESH_MARGIN_MS,
} from "../constants";

/** `byStatus` overrides the generic copy where the admin needs a specific explanation. */
export const adminError = (error: unknown, byStatus: Record<number, string> = {}): string => {
  const status = error instanceof AxiosError ? error.response?.status : undefined;
  return (status !== undefined && byStatus[status]) || describeApiFailure(error);
};

export const formatDate = (iso: string | null): string =>
  iso ? new Date(iso).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" }) : "Sin fecha";

/** Where a wedding card leads: straight to its unmoderated photos when it has any. */
export const eventLink = (event: AdminEvent): string =>
  event.pendingCount > 0 ? `/admin/events/${event.id}?tab=photos&status=PENDING` : `/admin/events/${event.id}`;

/** Who uploaded it, named like the guest list names devices; null when nothing identifies them. */
export const uploaderLabel = (photo: AdminPhoto): string | null =>
  photo.userName ?? (photo.guestUuid ? anonymousLabel(photo.guestUuid) : null);

export const photoAlt = (photo: AdminPhoto): string =>
  `Foto de ${uploaderLabel(photo) ?? "un invitado"}, ${formatDate(photo.uploadedAt)}`;

const REKOGNITION_REJECTION = /^Rejected by Rekognition:\s*/;

/**
 * Why a rejected photo was rejected, in Spanish. Approvals say nothing: every photo would repeat it.
 * The worker writes "Rejected by Rekognition: Explicit Nudity (85.3%), Violence (70.0%)".
 */
export const moderationNote = (photo: AdminPhoto): string | null => {
  if (photo.status !== "REJECTED") return null;
  const reason = photo.moderationDetails?.reason?.trim();
  if (!reason) return photo.moderationDetails?.source === "admin-manual" ? "Rechazada por el equipo" : null;
  if (!REKOGNITION_REJECTION.test(reason)) return `Motivo: ${reason}`;
  const labels = [...reason.replace(REKOGNITION_REJECTION, "").matchAll(/([^,(]+?)\s*\((\d+(?:\.\d+)?)%\)/g)].map(
    ([, name, confidence]) =>
      `${MODERATION_LABEL[name.trim().toLowerCase()] ?? name.trim()} (${Math.round(Number(confidence))} %)`,
  );
  return labels.length > 0 ? `Motivo: ${labels.join(", ")}` : "Rechazada por la moderación automática";
};

/** When a presigned S3 URL stops working (X-Amz-Date + X-Amz-Expires), or null if it does not say. */
export const urlExpiresAt = (url: string): number | null => {
  try {
    const params = new URL(url).searchParams;
    const signed = params.get("X-Amz-Date")?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
    const seconds = Number(params.get("X-Amz-Expires"));
    if (!signed || !seconds) return null;
    const [, year, month, day, hour, minute, second] = signed.map(Number);
    return Date.UTC(year, month - 1, day, hour, minute, second) + seconds * 1000;
  } catch {
    return null;
  }
};

export const isUrlExpiring = (url: string, now = Date.now()): boolean => {
  const expiresAt = urlExpiresAt(url);
  return expiresAt !== null && now >= expiresAt - URL_REFRESH_MARGIN_MS;
};

/** Short state for the wedding list; null for an active wedding. */
export const eventStateLabel = (event: AdminEvent): string | null =>
  !event.isActive ? "Desactivada" : (EVENT_STATE_LABEL[event.status] ?? null);

export const formatDay = (iso: string): string => new Date(iso).toLocaleDateString("es", { day: "numeric" });

export const formatMonth = (iso: string): string =>
  new Date(iso).toLocaleDateString("es", { month: "short", year: "numeric" });

export const formatWeekdayTime = (iso: string): string =>
  new Date(iso).toLocaleString("es", { weekday: "long", hour: "2-digit", minute: "2-digit" });

export const formatBucket = (date: Date, unit: UploadUnit): string => {
  const day = date.toLocaleDateString("es", { day: "numeric", month: "short" });
  return unit === "hour" ? `${day}, ${date.getHours()} h` : day;
};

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
  if (action === "EVENT_TOKEN_REGENERATED") return KeyRound;
  if (action === "EVENT_ACTIVATED" || action === "EVENT_DEACTIVATED") return Power;
  if (action === "PHOTO_APPROVED") return Check;
  if (action === "PHOTO_REJECTED" || action === "PHOTO_DELETED") return Trash2;
  return Pencil;
};

/** Photo ids mean nothing to a person; devices match the short id in the guest list. */
export const readableTarget = ({ action, target }: AuditEntry): string | null => {
  if (action.startsWith("ADMIN_")) return target;
  return action.startsWith("DEVICE_") && target ? anonymousLabel(target) : null;
};

/**
 * Labels for the time axis, null where a bar gets none: at most MAX_AXIS_LABELS, evenly spaced,
 * plus the last bar when it has room. Hours repeat the date only where the day changes.
 */
export const axisLabels = (buckets: UploadBucket[], unit: UploadUnit): (string | null)[] => {
  const step = Math.ceil(buckets.length / MAX_AXIS_LABELS);
  let lastDay = "";
  return buckets.map((bucket, index) => {
    const last = index === buckets.length - 1;
    if (index % step !== 0 && !last) return null;
    if (last && index % step !== 0 && index % step <= step / 2) return null;
    if (unit === "day") return formatBucket(bucket.start, unit);
    const day = bucket.start.toDateString();
    if (day === lastDay) return `${bucket.start.getHours()} h`;
    lastDay = day;
    return formatBucket(bucket.start, unit);
  });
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
