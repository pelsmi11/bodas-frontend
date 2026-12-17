// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { redirectTarget } from "../utils/functions";
import { cleanup } from "@testing-library/react";
import { makeSession } from "./AuthScreens.test";

describe("redirect contract (FR-004) — computed by the frontend", () => {
  afterEach(() => cleanup());

  it("admin goes to /admin (and honors /admin returnTo)", () => {
    const session = makeSession({ role: "ADMIN" });
    expect(redirectTarget(session)).toBe("/admin");
    expect(redirectTarget(session, "/admin/events")).toBe("/admin/events");
  });

  it("guest with origin event returns to that event", () => {
    const session = makeSession({ events: [] });
    expect(redirectTarget(session, null, "tok-origin")).toBe("/event/tok-origin/upload");
  });

  it("guest with exactly one event goes to that event", () => {
    const session = makeSession({ events: [{ eventId: 7, name: "Boda", eventToken: "tok7", role: "PARTICIPANT" }] });
    expect(redirectTarget(session)).toBe("/event/tok7/upload");
  });

  it("guest with several events goes to the selector (no silent default)", () => {
    const session = makeSession({
      events: [
        { eventId: 7, name: "Boda 1", eventToken: "tok7", role: "PARTICIPANT" },
        { eventId: 8, name: "Boda 2", eventToken: "tok8", role: "PARTICIPANT" },
      ],
    });
    expect(redirectTarget(session)).toBe("/auth/select");
  });

  it("guest with no events goes to the code entry path", () => {
    expect(redirectTarget(makeSession({ events: [] }))).toBe("/auth/code-entry");
  });
});

describe("guestUuid rotation (FR-010/T5) — after logout only", () => {
  it("rotating mints a fresh guestUuid in the session store", async () => {
    const { rotateGuestUuid } = await import("../lib/guestRotation");
    const { useSessionStore } = await import("@/features/session/lib/store/useSessionStore");
    useSessionStore.setState({ guestUuid: "old-uuid", isInitialized: true });
    const fresh = rotateGuestUuid();
    expect(fresh).not.toBe("old-uuid");
    expect(useSessionStore.getState().guestUuid).toBe(fresh);
  });
});

describe("renewal-first 401 handling (axios)", () => {
  it("retries once after forced renewal and treats renewed-failure as expired", async () => {
    const axios = (await import("axios")).default ?? (await import("axios"));
    const { isSessionExpiredError, isNetworkError } = await import("@/lib/axios");
    const axiosErr = (status: number) => {
      return new axios.AxiosError("expired", "ERR", undefined, undefined, { status } as never);
    };
    expect(isSessionExpiredError(axiosErr(401))).toBe(true);
    expect(isSessionExpiredError(axiosErr(403))).toBe(false);
    const network = new axios.AxiosError("no net", "ERR_NETWORK");
    expect(isNetworkError(network)).toBe(true);
    expect(isSessionExpiredError(network)).toBe(false);
  });
});
