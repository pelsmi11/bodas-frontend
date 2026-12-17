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

import { MemoryRouter } from "react-router-dom";
import { EventPhotos } from "./EventPhotos";

const renderPhotos = (url = "/admin/events/1?tab=photos&status=PENDING") =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <EventPhotos eventId={1} />
    </MemoryRouter>,
  );

const page = (ids: string[], extra: Record<string, unknown> = {}) => ({
  data: {
    data: {
      content: ids.map((id) => ({
        id,
        status: "PENDING",
        userName: id,
        guestUuid: null,
        eventId: 1,
        uploadedAt: null,
        moderationDetails: null,
        imageUrl: `https://s3/${id}`,
        thumbnailUrl: `https://s3/${id}`,
        ...extra,
      })),
      totalElements: ids.length,
      totalPages: 1,
      number: 0,
    },
  },
});

describe("EventPhotos", () => {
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
    renderPhotos();

    await userEvent.click(await screen.findByRole("button", { name: /Marcar foto de ana/ }));
    await userEvent.click(screen.getByRole("button", { name: "Aprobar" }));

    expect(post).toHaveBeenCalledWith("/v1/admin/photos/moderate", { photoIds: ["ana"], action: "APPROVE" });
    await waitFor(() => expect(screen.queryByRole("button", { name: /Foto de ana/ })).toBeNull());
  });

  it("enlarges a photo, moves through the page and marks from the viewer", async () => {
    get.mockResolvedValueOnce(page(["ana", "leo"]));
    renderPhotos();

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
    renderPhotos();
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
    renderPhotos();
    await userEvent.click(await screen.findByRole("button", { name: /^Foto de ana/ }));
    const viewer = within(screen.getByRole("dialog"));

    await userEvent.click(viewer.getByRole("button", { name: "Aprobar" }));

    expect(await viewer.findByText("Falló")).toBeTruthy();
    expect(viewer.getByRole("img").getAttribute("src")).toBe("https://s3/ana");
  });

  it("asks before deleting", async () => {
    get.mockResolvedValueOnce(page(["ana"])).mockResolvedValueOnce(page([]));
    renderPhotos();

    await userEvent.click(await screen.findByRole("button", { name: "Marcar todas" }));
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(remove).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "¿Borrar 1 foto?" }));

    expect(remove).toHaveBeenCalledWith("/v1/admin/photos", { params: { ids: "ana" } });
    expect(await screen.findByText("No hay fotos con este filtro.")).toBeTruthy();
  });

  it("opens on the status filter in the link and keeps it in the URL", async () => {
    get.mockResolvedValue(page([]));
    renderPhotos();

    expect(await screen.findByRole("button", { name: "Pendientes", pressed: true })).toBeTruthy();
    expect(get).toHaveBeenCalledWith(expect.stringContaining("/events/1/photos"), {
      params: expect.objectContaining({ status: "PENDING", page: 0 }),
    });
    await userEvent.click(screen.getByRole("button", { name: "Todas" }));
    await waitFor(() =>
      expect(get).toHaveBeenLastCalledWith(expect.stringContaining("/events/1/photos"), {
        params: expect.not.objectContaining({ status: expect.anything() }),
      }),
    );
  });

  it("offers only the decisions that change something for the marked photos", async () => {
    get.mockResolvedValueOnce(page(["ana"], { status: "APPROVED" }));
    renderPhotos("/admin/events/1?tab=photos&status=APPROVED");

    await userEvent.click(await screen.findByRole("button", { name: /Marcar foto de ana/ }));

    expect(screen.getByRole("button", { name: "Aprobar" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "Rechazar" })).toHaveProperty("disabled", false);
    // The filter already says the status.
    expect(screen.queryByText("Aprobada")).toBeNull();
  });

  it("blocks the device that uploaded the photo from the viewer, after asking", async () => {
    get.mockResolvedValueOnce(page(["ana"], { userName: null, guestUuid: "1234abcd-0000-0000-0000-000000000000" }));
    post.mockResolvedValueOnce({ data: { data: 1 } });
    renderPhotos();

    await userEvent.click(await screen.findByRole("button", { name: /^Foto de Anónimo 1234abcd/ }));
    const viewer = within(screen.getByRole("dialog"));
    await userEvent.click(viewer.getByRole("button", { name: /Bloquear a quien la subió/ }));
    expect(post).not.toHaveBeenCalled();
    await userEvent.click(viewer.getByRole("button", { name: "¿Bloquear ese dispositivo?" }));

    expect(post).toHaveBeenCalledWith("/v1/admin/events/1/devices/block", {
      guestUuids: ["1234abcd-0000-0000-0000-000000000000"],
    });
  });

  it("shows why a photo was rejected, in Spanish", async () => {
    get.mockResolvedValueOnce(
      page(["ana"], {
        status: "REJECTED",
        moderationDetails: { source: "rekognition", reason: "Rejected by Rekognition: Explicit Nudity (85.3%)" },
      }),
    );
    renderPhotos("/admin/events/1?tab=photos");

    expect(await screen.findByText("Motivo: desnudez explícita (85 %)")).toBeTruthy();
  });

  it("reloads the list when an image link expired, and marks other broken images", async () => {
    const signed = (minutesAgo: number) => {
      const date = new Date(Date.now() - minutesAgo * 60_000).toISOString().replace(/[-:]|\.\d{3}/g, "");
      return `https://s3/ana?X-Amz-Date=${date}&X-Amz-Expires=3600`;
    };
    const fresh = signed(0);
    get
      .mockResolvedValueOnce(page(["ana"], { thumbnailUrl: signed(70) }))
      .mockResolvedValueOnce(page(["ana"], { thumbnailUrl: fresh }));
    const { container } = renderPhotos();
    await screen.findByRole("button", { name: /^Foto de ana/ });

    container.querySelector("img")?.dispatchEvent(new Event("error"));
    await waitFor(() => expect(container.querySelector("img")?.getAttribute("src")).toBe(fresh));

    container.querySelector("img")?.dispatchEvent(new Event("error"));
    expect(await screen.findByText("Sin imagen")).toBeTruthy();
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("shows the failure with a retry", async () => {
    get.mockRejectedValueOnce(new Error("x")).mockResolvedValueOnce(page(["ana"]));
    renderPhotos();

    expect(await screen.findByText("Falló")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("button", { name: /Foto de ana/ })).toBeTruthy();
  });
});
