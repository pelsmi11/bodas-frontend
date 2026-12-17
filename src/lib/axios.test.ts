import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/auth/lib/authClient", () => ({ getAccessToken: vi.fn(), forceTokenRefresh: vi.fn() }));

import { getApiErrorMessage } from "./axios";

const failure = (status: number, message: string) =>
  new AxiosError("x", "ERR", undefined, undefined, {
    status,
    data: { success: false, message },
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe("getApiErrorMessage", () => {
  it("never shows the backend's own message to a guest", () => {
    expect(getApiErrorMessage(failure(404, "Event not found or inactive"), "Falló", { 404: "No existe" })).toBe(
      "No existe",
    );
    expect(getApiErrorMessage(failure(500, "NullPointerException"), "Falló")).toBe("Falló");
  });

  it("explains a lost connection and a service that is down", () => {
    expect(getApiErrorMessage(new AxiosError("Network Error"), "Falló")).toMatch(/^Sin conexión/);
    expect(getApiErrorMessage(failure(503, "down"), "Falló")).toMatch(/no está disponible/);
  });
});
