import { bodasApi, getApiErrorMessage, unwrapApiResponse } from "@/lib/axios";
import { EVENT_NOT_FOUND } from "./guestErrors";
import type { ApiResponse, Event } from "@/types";

export async function getEventByEventToken(eventToken: string): Promise<Event> {
  try {
    const response = await bodasApi.get<ApiResponse<Event>>(
      `/v1/events/${encodeURIComponent(eventToken)}`,
    );
    return unwrapApiResponse(response);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "No se pudo cargar la boda. Intenta de nuevo.", { 404: EVENT_NOT_FOUND }), { cause: error });
  }
}
