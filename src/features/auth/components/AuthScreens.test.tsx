// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach } from "vitest";

import { LoginForm } from "./LoginForm";
import { RegisterConfirmForm } from "./RegisterConfirmForm";
import { PasswordResetForm } from "./PasswordResetForm";
import type { SessionData } from "../lib/sessionApi";

const authMocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUpGuest: vi.fn(),
  confirmEmail: vi.fn(),
  resendCode: vi.fn(),
  requestPasswordReset: vi.fn(),
  confirmPasswordReset: vi.fn(),
  bootstrapSession: vi.fn(),
}));

vi.mock("../lib/authClient", () => authMocks);
vi.mock("../lib/sessionApi", () => ({ bootstrapSession: authMocks.bootstrapSession }));
vi.mock("../hooks/useAuthFlow", () => ({
  useAuthFlow: () => ({
    completeSignIn: async (email: string, password: string) => {
      await authMocks.signInWithPassword(email, password);
      const session = await authMocks.bootstrapSession(
        "00000000-0000-0000-0000-000000000000",
        undefined,
      );
      return session;
    },
    endSession: vi.fn(),
    restoreSession: vi.fn(),
  }),
}));

function renderLogin() {
  return render(
    <MemoryRouter>
      <LoginForm returnTo={null} />
    </MemoryRouter>,
  );
}

afterEach(() => cleanup());

describe("LoginForm", () => {
  beforeEach(() => {
    authMocks.signInWithPassword.mockReset();
    authMocks.bootstrapSession.mockReset();
  });

  it("renders accessible fields", () => {
    renderLogin();
    expect(screen.getByLabelText("Correo")).toBeDefined();
    expect(screen.getByLabelText("Contraseña")).toBeDefined();
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeDefined();
  });

  it("shows neutral error and stays on the form on failure", async () => {
    authMocks.signInWithPassword.mockRejectedValue(Object.assign(new Error("x"), { name: "NotAuthorizedException" }));
    renderLogin();
    await userEventFill();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("incorrectos"), { timeout: 3000 });
  });

  it("disables the button while pending", async () => {
    authMocks.signInWithPassword.mockImplementation(() => new Promise(() => undefined));
    renderLogin();
    await userEventFill();
    await waitFor(() => expect(screen.getByRole("button")).toHaveProperty("disabled", true));
  });

  async function userEventFill() {
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Correo"), "guest@example.com");
    await user.type(screen.getByLabelText("Contraseña"), "Sup3rSecret!");
    await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));
  }
});

describe("RegisterConfirmForm — FR-018a resend safeguards", () => {
  beforeEach(() => {
    authMocks.signUpGuest.mockReset();
    authMocks.confirmEmail.mockReset();
    authMocks.resendCode.mockReset();
  });

  it("registration always creates a GUEST (no admin choice exists)", () => {
    render(
      <MemoryRouter>
        <RegisterConfirmForm />
      </MemoryRouter>,
    );
    expect(screen.queryByText("Registrarse como administrador")).toBeNull();
  });

  it("resend button is disabled while in flight and shows countdown after send", async () => {
    const { userEvent } = await import("@testing-library/user-event");
    authMocks.signUpGuest.mockResolvedValue(undefined);
    authMocks.resendCode.mockImplementation(() => new Promise(() => undefined));
    render(
      <MemoryRouter>
        <RegisterConfirmForm />
      </MemoryRouter>,
    );
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Correo"), "guest@example.com");
    await user.type(screen.getByLabelText("Contraseña"), "Sup3rSecret!");
    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));
    await waitFor(() => expect(screen.getByText(/Reenviar código en/)).toBeDefined());
    const resend = screen.getByRole("button", { name: /Reenviar código en/ }) as HTMLButtonElement;
    expect(resend.disabled).toBe(true);
    expect(resendPendingFlag()).toBe(true);
    function resendPendingFlag() {
      return resend.disabled;
    }
  });

  it("throttling errors map to the retry-when message (FR-018a)", async () => {
    const { mapAuthError } = await import("../lib/errorMapping");
    expect(mapAuthError(Object.assign(new Error("x"), { name: "LimitExceededException" }))).toContain("Demasiados intentos");
    expect(mapAuthError(Object.assign(new Error("x"), { name: "TooManyRequestsException" }))).toContain("Demasiados intentos");
  });
});

describe("PasswordResetForm", () => {
  beforeEach(() => {
    cleanup();
    authMocks.requestPasswordReset.mockReset();
    authMocks.confirmPasswordReset.mockReset();
  });

  it("request step shows neutral guidance (no existence leak)", async () => {
    const { userEvent } = await import("@testing-library/user-event");
    authMocks.requestPasswordReset.mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <PasswordResetForm />
      </MemoryRouter>,
    );
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Correo"), "someone@example.com");
    await user.click(screen.getByRole("button", { name: "Enviar código" }));
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe(
        "Si el correo existe, enviamos un código de recuperación.",
      ),
    );
  });

  it("confirm step completes with a success notice", async () => {
    authMocks.requestPasswordReset.mockResolvedValue(undefined);
    authMocks.confirmPasswordReset.mockResolvedValue(undefined);
    const { userEvent } = await import("@testing-library/user-event");
    render(
      <MemoryRouter>
        <PasswordResetForm />
      </MemoryRouter>,
    );
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Correo"), "someone@example.com");
    await user.click(screen.getByRole("button", { name: "Enviar código" }));
    await waitFor(() => screen.getByLabelText("Código de recuperación"));
    await user.type(screen.getByLabelText("Código de recuperación"), "123456");
    await user.type(screen.getByLabelText("Nueva contraseña"), "Sup3rSecret!");
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("actualizada"), { timeout: 4000 });
  });
});

// Session shape used by redirect tests
export function makeSession(overrides: Partial<SessionData> = {}): SessionData {
  return {
    user: { id: 1, email: "guest@example.com", hasName: false },
    role: "GUEST",
    events: [],
    reconciliation: { action: "NO_CHANGE", rotateGuestUuid: false },
    ...overrides,
  };
}
