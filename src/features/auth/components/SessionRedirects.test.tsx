// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";

const mocks = vi.hoisted(() => ({ getAccessToken: vi.fn(), bootstrapSession: vi.fn() }));
vi.mock("../lib/authClient", () => ({ ...mocks, forceTokenRefresh: vi.fn() }));
vi.mock("../lib/sessionApi", () => ({ bootstrapSession: mocks.bootstrapSession }));
vi.mock("@/features/wall/WallPage", () => ({ default: () => <p>muro</p> }));
vi.mock("@/features/upload/UploadPage", () => ({ default: () => <p>subir</p> }));
vi.mock("@/features/admin/pages", () => {
  const Page = () => <p>panel</p>;
  return { ActivityPage: Page, EventDetailPage: Page, EventsPage: Page, TeamPage: Page };
});

import App from "@/App";
import { readAuthParams } from "../utils/functions";

const Where = () => <p data-testid="where">{useLocation().pathname}</p>;
const path = () => screen.getByTestId("where").textContent;

/** Opens `url` with a pending session check and returns the function that finishes it. */
const open = (url: string, role: "ADMIN" | "GUEST" | null, eventTokens: string[] = []) => {
  let finish = () => {};
  mocks.getAccessToken.mockReturnValue(
    new Promise((resolve) => (finish = () => resolve(role ? "token" : undefined))),
  );
  mocks.bootstrapSession.mockResolvedValue({
    role,
    events: eventTokens.map((eventToken) => ({ eventId: 1, name: "Boda", eventToken, role: "GUEST" })),
    reconciliation: { action: "", rotateGuestUuid: false },
  });
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
      <Where />
    </MemoryRouter>,
  );
  return () => finish();
};

describe("session restore on page load", () => {
  // Compile the lazy admin chunk once up front, as a browser would have it cached;
  // otherwise the first test pays its ~0.7 s cold compile inside a findBy* wait.
  beforeAll(() => import("@/features/admin/AdminRoutes"));
  afterEach(cleanup);

  it("keeps an admin on the admin page, without showing the login", async () => {
    const finish = open("/admin/events/3", "ADMIN");
    expect(await screen.findByText("Comprobando tu sesión…")).toBeTruthy();
    expect(path()).toBe("/admin/events/3");
    expect(screen.queryByLabelText("Contraseña")).toBeNull();
    finish();
    expect(await screen.findByText("panel")).toBeTruthy();
    expect(path()).toBe("/admin/events/3");
  });

  it.each([
    ["wall", "muro"],
    ["upload", "subir"],
  ])("lets an admin open the %s", async (page, text) => {
    open(`/event/abc/${page}`, "ADMIN")();
    await vi.waitFor(() => expect(mocks.bootstrapSession).toHaveBeenCalled());
    expect(await screen.findByText(text)).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(path()).toBe(`/event/abc/${page}`);
  });

  it("rewrites an event code typed any way to its canonical form", async () => {
    open("/event/ABCDEFGHIJ/wall?tv=1", null)();
    expect(await screen.findByText("muro")).toBeTruthy();
    expect(path()).toBe("/event/abc-defg-hij/wall");
  });

  it("keeps a guest on the event they opened", async () => {
    open("/event/abc/wall", "GUEST", ["other"])();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(path()).toBe("/event/abc/wall");
  });

  it("sends a signed-in admin from the login to the panel", async () => {
    const finish = open("/", "ADMIN");
    expect(screen.queryByLabelText("Contraseña")).toBeNull();
    finish();
    expect(await screen.findByText("panel")).toBeTruthy();
    expect(path()).toBe("/admin/events");
  });

  it("sends anonymous visitors of the panel to the login", async () => {
    open("/admin", null)();
    expect(await screen.findByLabelText("Contraseña")).toBeTruthy();
    expect(path()).toBe("/");
  });

  it("keeps guests out of the panel", async () => {
    open("/admin", "GUEST", ["abc"])();
    await vi.waitFor(() => expect(path()).toBe("/event/abc/upload"));
  });

  it("ignores return targets outside the app", () => {
    expect(readAuthParams("?returnTo=//evil.com").returnTo).toBeNull();
    expect(readAuthParams("?returnTo=/\\evil.com").returnTo).toBeNull();
    expect(readAuthParams("?returnTo=https://evil.com").returnTo).toBeNull();
    expect(readAuthParams("?returnTo=/event/abc").returnTo).toBe("/event/abc");
  });
});
