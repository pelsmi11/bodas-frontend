import { bodasApi, getApiErrorMessage, unwrapApiResponse } from "@/lib/axios";
import type { ApiResponse, Event } from "@/types";

export async function getEventByEventToken(eventToken: string): Promise<Event> {
  try {
    const response = await bodasApi.get<ApiResponse<Event>>(
      `/v1/events/${encodeURIComponent(eventToken)}`,
    );
    return unwrapApiResponse(response);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "No se pudo cargar el evento"), { cause: error });
  }
}
