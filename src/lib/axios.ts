import axios, { AxiosError, type AxiosResponse } from "axios";
import type { ApiError, ApiResponse } from "@/types";

export const bodasApiBaseUrl = (
  import.meta.env.VITE_BODAS_API_URL || "/api"
).replace(/\/$/, "");

export const bodasApi = axios.create({
  baseURL: bodasApiBaseUrl,
});

export const unwrapApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  return response.data.data;
};

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof AxiosError) {
    const apiError = error.response?.data as ApiError | undefined;
    return apiError?.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};
