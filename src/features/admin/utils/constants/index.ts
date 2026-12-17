import { CalendarHeart, History, Users } from "lucide-react";
import type { Transition } from "motion/react";
import type { PhotoStatus } from "@/types/admin";

export const ADMIN_SECTIONS = [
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

export const EVENT_STATE_LABEL: Record<string, string> = {
  DRAFT: "Borrador",
  ENDED: "Terminada",
  ARCHIVED: "Archivada",
};

/** Presigned photo URLs last one hour; reload a little before they stop working. */
export const URL_REFRESH_MARGIN_MS = 5 * 60_000;

/** Most labels on the time axis of the uploads chart. */
export const MAX_AXIS_LABELS = 6;

/** Rekognition moderation labels (categories and their common sub-labels), keyed in lower case. */
export const MODERATION_LABEL: Record<string, string> = {
  "explicit nudity": "desnudez explícita",
  nudity: "desnudez",
  "graphic male nudity": "desnudez masculina explícita",
  "graphic female nudity": "desnudez femenina explícita",
  "sexual activity": "actividad sexual",
  "illustrated explicit nudity": "desnudez explícita ilustrada",
  "adult toys": "juguetes para adultos",
  suggestive: "contenido sugerente",
  "female swimwear or underwear": "traje de baño o ropa interior femenina",
  "male swimwear or underwear": "traje de baño o ropa interior masculina",
  "partial nudity": "desnudez parcial",
  "barechested male": "hombre sin camisa",
  "revealing clothes": "ropa reveladora",
  "sexual situations": "situaciones sexuales",
  violence: "violencia",
  "graphic violence or gore": "violencia gráfica",
  "physical violence": "violencia física",
  "weapon violence": "violencia con armas",
  weapons: "armas",
  "self injury": "autolesiones",
  "visually disturbing": "contenido perturbador",
  "emaciated bodies": "cuerpos demacrados",
  corpses: "cadáveres",
  hanging: "ahorcamiento",
  "air crash": "accidente aéreo",
  "explosions and blasts": "explosiones",
  "rude gestures": "gestos groseros",
  "middle finger": "dedo medio",
  "drugs & tobacco": "drogas y tabaco",
  drugs: "drogas",
  "drug products": "drogas",
  "drug use": "consumo de drogas",
  pills: "pastillas",
  "drug paraphernalia": "utensilios para drogas",
  tobacco: "tabaco",
  "tobacco products": "productos de tabaco",
  smoking: "fumar",
  alcohol: "alcohol",
  drinking: "beber alcohol",
  "alcoholic beverages": "bebidas alcohólicas",
  gambling: "apuestas",
  "hate symbols": "símbolos de odio",
  "nazi party": "símbolos nazis",
  "white supremacy": "supremacismo blanco",
  extremist: "extremismo",
};

export const ACTION_LABEL: Record<string, string> = {
  EVENT_CREATED: "creó la boda",
  EVENT_UPDATED: "editó la boda",
  EVENT_TOKEN_REGENERATED: "cambió el código",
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
