// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminEvent } from "@/types/admin";

const { post, patch } = vi.hoisted(() => ({ post: vi.fn(), patch: vi.fn() }));
vi.mock("@/lib/axios", () => ({
  bodasApi: { post, patch, put: patch },
  bodasApiBaseUrl: "/api",
  describeApiFailure: () => "Falló",
  unwrapApiResponse: (response: { data: { data: unknown } }) => response.data.data,
}));

import { EventHeader } from "./EventHeader";

const event = {
  id: 1,
  name: "Boda de Ana y Leo",
  token: "abc-defg-hij",
  isActive: true,
  status: "ACTIVE",
  eventDate: null,
  description: null,
} as unknown as AdminEvent;

describe("EventHeader", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // jsdom lacks modal dialogs.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    post.mockResolvedValue({ data: { data: { token: "new-code-xyz" } } });
  });
  afterEach(cleanup);

  it("asks in a dialog before changing the code, and cancelling changes nothing", async () => {
    const onChanged = vi.fn();
    render(<EventHeader event={event} onChanged={onChanged} />);

    await userEvent.click(screen.getByRole("button", { name: "Cambiar código" }));
    const dialog = within(screen.getByRole("dialog", { name: "¿Cambiar el código?" }));
    expect(dialog.getByText(/abc-defg-hij/)).toBeTruthy();
    await userEvent.click(dialog.getByRole("button", { name: "Cancelar" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(post).not.toHaveBeenCalled();
  });

  it("changes the code once confirmed", async () => {
    const onChanged = vi.fn();
    render(<EventHeader event={event} onChanged={onChanged} />);

    await userEvent.click(screen.getByRole("button", { name: "Cambiar código" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cambiar código" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(post).toHaveBeenCalledWith("/v1/admin/events/1/regenerate-token", undefined);
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
  });

  it("asks in a dialog before deactivating; Escape cancels", async () => {
    render(<EventHeader event={event} onChanged={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Desactivar" }));
    const dialog = screen.getByRole("dialog", { name: "¿Desactivar la boda?" });
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(patch).not.toHaveBeenCalled();
    expect(post).not.toHaveBeenCalled();
  });
});
