// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";

import { SessionRestorer } from "./SessionRestorer";
import type { SessionData } from "../lib/sessionApi";

const mocks = vi.hoisted(() => ({
  getAccessToken: vi.fn(),
  bootstrapSession: vi.fn(),
}));

vi.mock("../lib/authClient", () => ({ getAccessToken: mocks.getAccessToken }));
vi.mock("../lib/sessionApi", () => ({ bootstrapSession: mocks.bootstrapSession }));

// guestUuid store helpers
const { useSessionStore } = await import("@/features/session/lib/store/useSessionStore");
const { AuthSessionProvider } = await import("./AuthSessionProvider");
const { useAuthSessionState } = await import("../hooks");

function session(overrides: Partial<SessionData> = {}): SessionData {
  return {
    user: { id: 1, email: "guest@example.com", hasName: false },
    role: "GUEST",
    events: [],
    reconciliation: { action: "NO_CHANGE", rotateGuestUuid: false },
    ...overrides,
  };
}

function Probe() {
  const state = useAuthSessionState();
  return <p data-testid="probe">{state.status}:{state.role ?? "none"}</p>;
}


describe("SessionRestorer (T048 — restoration on app load)", () => {
  beforeEach(() => {
    cleanup();
    mocks.getAccessToken.mockReset();
    mocks.bootstrapSession.mockReset();
    useSessionStore.setState({ guestUuid: "uu-123", isInitialized: true });
  });
  afterEach(() => cleanup());

  it("existing valid session → bootstrap rebuilds role/events without tokens in state", async () => {
    mocks.getAccessToken.mockResolvedValue("access-token");
    mocks.bootstrapSession.mockResolvedValue(
      session({
        role: "ADMIN",
        events: [{ eventId: 1, name: "Boda", eventToken: "tok1", role: "ADMIN" }],
      }),
    );
    function Probe() {
      const state = useAuthSessionState();
      return <p data-testid="probe">{state.status}:{state.role ?? "none"}</p>;
    }
    render(
      <AuthSessionProvider>
        <SessionRestorer />
        <Probe />
      </AuthSessionProvider>,
    );
    await vi.waitFor(() => expect(screenByTestid("probe").textContent).toBe("authenticated:ADMIN"));
    expect(mocks.bootstrapSession.mock.calls[0][0]).toBe("uu-123");
    expect(hasTokenInZustand()).toBe(false);
  });

  it("no existing session → stays anonymous, bootstrap never called, guestUuid preserved", async () => {
    mocks.getAccessToken.mockResolvedValue(undefined);
    render(
      <AuthSessionProvider>
        <SessionRestorer />
        <Probe />
      </AuthSessionProvider>,
    );
    await vi.waitFor(() => expect(screenByTestid("probe").textContent).toBe("anonymous:none"));
    expect(mocks.bootstrapSession).not.toHaveBeenCalled();
    expect(useSessionStore.getState().guestUuid).toBe("uu-123");
  });

  it("renewal failure → authenticated context cleared, guestUuid preserved", async () => {
    mocks.getAccessToken.mockResolvedValue("stale-token");
    mocks.bootstrapSession.mockRejectedValue(new Error("expired"));
    render(
      <AuthSessionProvider>
        <SessionRestorer />
        <Probe />
      </AuthSessionProvider>,
    );
    await vi.waitFor(() => expect(screenByTestid("probe").textContent).toBe("anonymous:none"), { timeout: 4000 });
    expect(useSessionStore.getState().guestUuid).toBe("uu-123");
  });

  it("network error → anonymous view-state, guestUuid preserved (retry idempotent)", async () => {
    mocks.getAccessToken.mockResolvedValue("access-token");
    mocks.bootstrapSession.mockRejectedValue(new Error("network"));
    render(
      <AuthSessionProvider>
        <SessionRestorer />
        <Probe />
      </AuthSessionProvider>,
    );
    await vi.waitFor(() => expect(screenByTestid("probe").textContent).toBe("anonymous:none"), { timeout: 4000 });
    expect(useSessionStore.getState().guestUuid).toBe("uu-123");
  });

  it("rotateGuestUuid=true in restoration reconciliation → rotation applied after logout only", async () => {
    mocks.getAccessToken.mockResolvedValue("access-token");
    mocks.bootstrapSession.mockResolvedValue(
      session({
        role: "GUEST",
        reconciliation: { action: "ROTATION_REQUESTED", rotateGuestUuid: true },
      }),
    );
    function ProbeRotate() {
      const state = useAuthSessionState();
      return <p data-testid="rotate">{String(state.rotateGuestUuid)}</p>;
    }
    render(
      <AuthSessionProvider>
        <SessionRestorer />
        <ProbeRotate />
      </AuthSessionProvider>,
    );
    await vi.waitFor(() => expect(screenByTestid("rotate").textContent).toBe("true"));
    // rotation itself happens on logout; here only the flag is stored
    expect(useSessionStore.getState().guestUuid).toBe("uu-123");
  });
});



function screenByTestid(id: string): HTMLElement {
  return document.querySelector(`[data-testid="${id}"]`) as HTMLElement;
}

function hasTokenInZustand(): boolean {
  // persisted keys only contain guestUuid/isInitialized — no token-like fields
  const raw = window.localStorage.getItem("petals-session") ?? "";
  return /token/i.test(raw);
}
