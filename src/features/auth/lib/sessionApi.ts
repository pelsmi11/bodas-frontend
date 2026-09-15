import { bodasApi } from "@/lib/axios";
import type { ApiResponse } from "@/types";

import { getAccessToken } from "./authClient";

/**
 * Idempotent bootstrap contract (single session endpoint, login AND
 * restoration). guestUuid is the PUBLIC contract field; legacy internal naming
 * never surfaces. The response contains NO photos (FR-012a).
 */
export interface SessionReconciliation {
  action: string;
  rotateGuestUuid: boolean;
}

export interface SessionEvent {
  eventId: number | null;
  name: string | null;
  eventToken: string;
  role: string;
}

export interface SessionProfile {
  id: number;
  email: string | null;
  hasName: boolean;
}

export interface SessionData {
  user: SessionProfile;
  role: "ADMIN" | "GUEST";
  events: SessionEvent[];
  reconciliation: { action: string; rotateGuestUuid: boolean };
  participation?: { eventToken: string; joined: boolean; alreadyMember: boolean };
}

export async function bootstrapSession(guestUuid: string, eventToken?: string): Promise<SessionData> {
  const token = await getAccessToken();
  const response = await bodasApi.post<ApiResponse<SessionData>>(
    "/v1/auth/session/bootstrap",
    { guestUuid, eventToken },
    { headers: token ? { Authorization: `Bearer ${token}` } : {} },
  );
  return response.data.data;
}
