import axios, { AxiosError, type AxiosResponse } from "axios";
import type { ApiError, ApiResponse } from "@/types";

import { getAccessToken, forceTokenRefresh } from "@/features/auth/lib/authClient";

export const bodasApiBaseUrl = (
  import.meta.env.VITE_BODAS_API_URL || "/api"
).replace(/\/$/, "");

export const bodasApi = axios.create({
  baseURL: bodasApiBaseUrl,
});

/** Attach the Cognito Access Token (Amplify-managed) to every request. */
bodasApi.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Renewal-first 401 handling: force a token refresh via Amplify and retry the
 * request once; only on renewal failure does the session become anonymous.
 * 401 (post-retry), 403, 404, 409, 503 and network errors map to neutral UX.
 */
bodasApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as
      | (NonNullable<AxiosError["config"]> & { _retried?: boolean })
      | undefined;
    if (error.response?.status === 401 && original && !original._retried) {
      original._retried = true;
      try {
        await forceTokenRefresh();
        const token = await getAccessToken();
        if (token) original.headers.Authorization = `Bearer ${token}`;
        return bodasApi.request(original);
      } catch {
        // renewal failed → treat session as anonymous
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  },
);

export function isSessionExpiredError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    // 401 after a renewal attempt counts as expired
    return status === 401;
  }
  return false;
}

/** True when the failure is a connectivity loss (no response/status at all). */
export function isNetworkError(error: unknown): boolean {
  return error instanceof AxiosError && error.response === undefined;
}

export function describeApiFailure(error: unknown): string {
  if (isNetworkError(error)) {
    return "Sin conexión. Verifica tu internet e intenta de nuevo.";
  }
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const apiMessage = (error.response?.data as ApiError | undefined)?.message;
    switch (status) {
      case 401:
        return "Tu sesión expiró. Vuelve a iniciar sesión.";
      case 403:
        return "No tienes permiso para esta acción.";
      case 404:
        return "No encontramos lo que buscabas.";
      case 409:
        return "Conflicto con el estado del dispositivo. Inicia sesión de nuevo.";
      case 503:
        return "Servicio temporalmente no disponible. Espera un momento e intenta de nuevo.";
      default:
        return apiMessage ?? "Algo salió mal. Intenta de nuevo.";
    }
  }
  return error instanceof Error ? error.message : "Error inesperado";
}

export const unwrapApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  return response.data.data;
};

/**
 * Copy for guests: never the backend's own message, which is English and technical.
 * `byStatus` holds the explanation a screen needs for a given status.
 */
export const getApiErrorMessage = (
  error: unknown,
  fallback: string,
  byStatus: Record<number, string> = {},
): string => {
  if (isNetworkError(error)) return "Sin conexión. Verifica tu internet e intenta de nuevo.";
  const status = error instanceof AxiosError ? error.response?.status : undefined;
  if (status !== undefined && byStatus[status]) return byStatus[status];
  if (status === 503) return "El servicio no está disponible ahora. Espera un momento e intenta de nuevo.";
  return fallback;
};
