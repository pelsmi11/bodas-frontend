import { bodasApi, bodasApiBaseUrl, unwrapApiResponse } from "@/lib/axios";
import type { ApiResponse } from "@/types";
import type {
  PhotoStatus,
  Page,
  AdminPhoto,
  AdminEvent,
  EventInput,
  EventStats,
  UploadsPerHour,
  EventDevice,
  AdminMember,
  AuditEntry,
} from "@/types/admin";

const base = "/v1/admin";
const get = async <T>(path: string, params?: object) =>
  unwrapApiResponse(await bodasApi.get<ApiResponse<T>>(base + path, { params }));
const post = async <T>(path: string, body?: object) =>
  unwrapApiResponse(await bodasApi.post<ApiResponse<T>>(base + path, body));

export const PHOTOS_PER_PAGE = 24;

export const adminApi = {
  moderate: (photoIds: string[], action: "APPROVE" | "REJECT") =>
    post<AdminPhoto[]>("/photos/moderate", { photoIds, action }),
  deletePhotos: async (ids: string[]) => {
    await bodasApi.delete(`${base}/photos`, { params: { ids: ids.join(",") } });
  },
  events: (search: string, page: number) =>
    get<Page<AdminEvent>>("/events", { page, search: search || undefined }),
  // shortcut: one page of 200 for filter menus; page through it if the team ever has more weddings.
  eventOptions: () => get<Page<AdminEvent>>("/events", { size: 200 }),
  event: (id: number) => get<AdminEvent>(`/events/${id}`),
  createEvent: (input: EventInput) => post<AdminEvent>("/events", input),
  updateEvent: async (id: number, input: EventInput) => {
    await bodasApi.patch(`${base}/events/${id}`, input);
  },
  setEventActive: (id: number, active: boolean) =>
    post<AdminEvent>(`/events/${id}/${active ? "activate" : "deactivate"}`),
  regenerateToken: (id: number) => post<{ token: string }>(`/events/${id}/regenerate-token`),
  stats: (id: number) => get<EventStats>(`/events/${id}/stats`),
  uploadsPerHour: (id: number) => get<UploadsPerHour[]>(`/events/${id}/uploads-per-hour`),
  eventPhotos: (id: number, status: PhotoStatus | "", page: number) =>
    get<Page<AdminPhoto>>(`/events/${id}/photos`, {
      page,
      size: PHOTOS_PER_PAGE,
      status: status || undefined,
    }),
  devices: (id: number, page: number) => get<Page<EventDevice>>(`/events/${id}/devices`, { page }),
  setBlocked: (id: number, guestUuid: string, blocked: boolean) =>
    post<number>(`/events/${id}/devices/${blocked ? "block" : "unblock"}`, { guestUuids: [guestUuid] }),
  exportUrl: async (id: number) => {
    const { ticket } = await post<{ ticket: string }>(`/events/${id}/export-ticket`);
    return `${bodasApiBaseUrl}/v1/exports/${ticket}`;
  },
  members: () => get<AdminMember[]>("/members"),
  grant: (email: string) => post<AdminMember>("/members", { email }),
  revoke: async (sub: string) => {
    await bodasApi.delete(`${base}/members/${encodeURIComponent(sub)}`);
  },
  audit: (page: number, eventId: number | null, adminSub: string | null) =>
    get<Page<AuditEntry>>("/audit", { page, eventId: eventId ?? undefined, adminSub: adminSub ?? undefined }),
};
