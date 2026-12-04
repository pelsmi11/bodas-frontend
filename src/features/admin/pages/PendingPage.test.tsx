// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { get, post, remove } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), remove: vi.fn() }));
vi.mock("@/lib/axios", () => ({
  bodasApi: { get, post, delete: remove },
  bodasApiBaseUrl: "/api",
  describeApiFailure: () => "Falló",
  unwrapApiResponse: (response: { data: { data: unknown } }) => response.data.data,
}));

import { PendingPage } from "./PendingPage";

const page = (ids: string[]) => ({
  data: {
    data: {
      content: ids.map((id) => ({
        id,
        status: "PENDING",
        userName: id,
        eventId: 1,
        uploadedAt: null,
        moderationDetails: null,
        imageUrl: `https://s3/${id}`,
        thumbnailUrl: `https://s3/${id}`,
      })),
      totalElements: ids.length,
      totalPages: 1,
      number: 0,
    },
  },
});

describe("PendingPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // jsdom lacks modal dialogs.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = () => {};
    post.mockResolvedValue({ data: { data: [] } });
    remove.mockResolvedValue({});
  });
  afterEach(cleanup);

  it("approves only the marked photos and reloads the queue", async () => {
    get.mockResolvedValueOnce(page(["ana", "leo"])).mockResolvedValueOnce(page(["leo"]));
    render(<PendingPage />);

    await userEvent.click(await screen.findByRole("button", { name: /Marcar foto de ana/ }));
    await userEvent.click(screen.getByRole("button", { name: "Aprobar" }));

    expect(post).toHaveBeenCalledWith("/v1/admin/photos/moderate", { photoIds: ["ana"], action: "APPROVE" });
    await waitFor(() => expect(screen.queryByRole("button", { name: /Foto de ana/ })).toBeNull());
  });

  it("enlarges a photo, moves through the page and marks from the viewer", async () => {
    get.mockResolvedValueOnce(page(["ana", "leo"]));
    render(<PendingPage />);

    await userEvent.click(await screen.findByRole("button", { name: /^Foto de ana/ }));
    const viewer = within(screen.getByRole("dialog"));
    expect(viewer.getByRole("img").getAttribute("src")).toBe("https://s3/ana");
    expect(screen.queryByRole("toolbar")).toBeNull();

    await userEvent.click(viewer.getByRole("button", { name: "Foto siguiente" }));
    expect(viewer.getByRole("img").getAttribute("src")).toBe("https://s3/leo");
    expect(viewer.getByRole("button", { name: "Foto siguiente" })).toHaveProperty("disabled", true);
    await userEvent.click(viewer.getByRole("button", { name: "Marcar" }));
    await userEvent.click(viewer.getByRole("button", { name: "Cerrar" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Aprobar" }));
    expect(post).toHaveBeenCalledWith("/v1/admin/photos/moderate", { photoIds: ["leo"], action: "APPROVE" });
  });

  it("decides inside the viewer, moves on and keeps the other marks", async () => {
    get
      .mockResolvedValueOnce(page(["ana", "leo", "eva"]))
      .mockResolvedValueOnce(page(["leo", "eva"]))
      .mockResolvedValueOnce(page(["eva"]));
    render(<PendingPage />);
    await userEvent.click(await screen.findByRole("button", { name: /Marcar foto de eva/ }));
    await userEvent.click(screen.getByRole("button", { name: /^Foto de ana/ }));
    const viewer = within(screen.getByRole("dialog"));

    await userEvent.click(viewer.getByRole("button", { name: "Aprobar" }));
    expect(post).toHaveBeenCalledWith("/v1/admin/photos/moderate", { photoIds: ["ana"], action: "APPROVE" });
    await waitFor(() => expect(viewer.getByRole("img").getAttribute("src")).toBe("https://s3/leo"));

    await userEvent.click(viewer.getByRole("button", { name: "Borrar" }));
    expect(remove).not.toHaveBeenCalled();
    await userEvent.click(viewer.getByRole("button", { name: "¿Borrar?" }));
    expect(remove).toHaveBeenCalledWith("/v1/admin/photos", { params: { ids: "leo" } });
    await waitFor(() => expect(viewer.getByRole("img").getAttribute("src")).toBe("https://s3/eva"));
    expect(viewer.getByRole("button", { name: "Borrar" })).toBeTruthy();
    expect(viewer.getByRole("button", { name: "Marcada" })).toBeTruthy();
  });

  it("stays on the photo when the decision fails", async () => {
    get.mockResolvedValue(page(["ana", "leo"]));
    post.mockRejectedValueOnce(new Error("x"));
    render(<PendingPage />);
    await userEvent.click(await screen.findByRole("button", { name: /^Foto de ana/ }));
    const viewer = within(screen.getByRole("dialog"));

    await userEvent.click(viewer.getByRole("button", { name: "Aprobar" }));

    expect(await viewer.findByText("Falló")).toBeTruthy();
    expect(viewer.getByRole("img").getAttribute("src")).toBe("https://s3/ana");
  });

  it("asks before deleting", async () => {
    get.mockResolvedValueOnce(page(["ana"])).mockResolvedValueOnce(page([]));
    render(<PendingPage />);

    await userEvent.click(await screen.findByRole("button", { name: "Marcar todas" }));
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(remove).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "¿Borrar 1 foto?" }));

    expect(remove).toHaveBeenCalledWith("/v1/admin/photos", { params: { ids: "ana" } });
    expect(await screen.findByText("Todo revisado")).toBeTruthy();
  });

  it("shows the failure with a retry", async () => {
    get.mockRejectedValueOnce(new Error("x")).mockResolvedValueOnce(page(["ana"]));
    render(<PendingPage />);

    expect(await screen.findByText("Falló")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("button", { name: /Foto de ana/ })).toBeTruthy();
  });
});
