export type PhotoStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
}

export interface AdminPhoto {
  id: string;
  status: PhotoStatus;
  userName: string | null;
  /** The uploading device; null for photos of signed-in users without one. */
  guestUuid: string | null;
  eventId: number;
  uploadedAt: string | null;
  moderationDetails: { reason?: string; source?: string } | null;
  imageUrl: string;
  thumbnailUrl: string;
}

export interface AdminEvent {
  id: number;
  name: string;
  token: string;
  eventDate: string | null;
  description: string | null;
  status: "DRAFT" | "ACTIVE" | "ENDED" | "ARCHIVED";
  isActive: boolean;
  photoCount: number;
  /** Still waiting for moderation: only while it runs, or after it failed. */
  pendingCount: number;
  rejectedCount: number;
}

export interface EventInput {
  name: string;
  eventDate: string | null;
  description: string;
}

export interface EventStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  deleted: number;
}

export interface UploadsPerHour {
  hour: string;
  uploads: number;
}

export interface EventDevice {
  guestUuid: string;
  name: string | null;
  email: string | null;
  lastActive: string | null;
  photoCount: number;
  blockedAt: string | null;
}

export interface AdminMember {
  sub: string;
  email: string | null;
}

export interface AuditEntry {
  id: number;
  adminSub: string;
  adminEmail: string | null;
  action: string;
  eventId: number | null;
  eventName: string | null;
  target: string | null;
  createdAt: string;
}
