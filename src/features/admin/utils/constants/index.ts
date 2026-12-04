import { CalendarHeart, History, Images, Users } from "lucide-react";
import type { Transition } from "motion/react";
import type { PhotoStatus } from "@/types/admin";

export const ADMIN_SECTIONS = [
  { to: "/admin", label: "Pendientes", icon: Images, end: true },
  { to: "/admin/events", label: "Bodas", icon: CalendarHeart },
  { to: "/admin/activity", label: "Actividad", icon: History },
  { to: "/admin/team", label: "Equipo", icon: Users },
];

/** Calm, no bounce (DESIGN.md). Reduced motion is handled by MotionConfig in AdminLayout. */
export const CALM: Transition = { duration: 0.4, ease: [0.22, 1, 0.36, 1] };

/** How long a destructive button keeps asking before it resets. */
export const CONFIRM_TIMEOUT_MS = 4000;
export const SEARCH_DEBOUNCE_MS = 300;

export const HOUR_MS = 3_600_000;
export const MAX_CHART_DAYS = 31;

export const EVENT_TABS = [
  ["photos", "Fotos"],
  ["guests", "Invitados"],
  ["summary", "Resumen"],
] as const;

export const PHOTO_FILTERS: [PhotoStatus | "", string][] = [
  ["", "Todas"],
  ["PENDING", "Pendientes"],
  ["APPROVED", "Aprobadas"],
  ["REJECTED", "Rechazadas"],
];

export const STATUS_LABEL: Record<PhotoStatus, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
};

export const ACTION_LABEL: Record<string, string> = {
  EVENT_CREATED: "creó la boda",
  EVENT_UPDATED: "editó la boda",
  EVENT_TOKEN_REGENERATED: "renovó el QR",
  EVENT_ACTIVATED: "activó la boda",
  EVENT_DEACTIVATED: "desactivó la boda",
  EVENT_ARCHIVED: "archivó la boda",
  PHOTOS_EXPORTED: "descargó las fotos",
  PHOTO_APPROVED: "aprobó una foto",
  PHOTO_REJECTED: "rechazó una foto",
  PHOTO_REOPENED: "devolvió una foto a pendientes",
  PHOTO_DELETED: "borró una foto",
  DEVICE_BLOCKED: "bloqueó un dispositivo",
  DEVICE_UNBLOCKED: "desbloqueó un dispositivo",
  ADMIN_GRANTED: "dio acceso de administrador",
  ADMIN_REVOKED: "quitó el acceso de administrador",
};
