import "@testing-library/jest-dom/vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const signInUrl = "http://localhost:3000/api/auth/sign-in/social";
const server = setupServer();
let LoginButton: typeof import("./login-button").LoginButton;
let onSignInResolved: (() => void) | undefined;

beforeAll(async () => {
  server.listen({ onUnhandledRequest: "error" });
  const { authClient } = await import("@guild0/auth/client");
  const signInSocial = authClient.signIn.social;
  vi.doMock("@guild0/auth/client", () => ({
    authClient: {
      signIn: {
        social: async (...args: Parameters<typeof signInSocial>) => {
          const result = await signInSocial(...args);
          onSignInResolved?.();
          return result;
        },
      },
    },
  }));
  ({ LoginButton } = await import("./login-button"));
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
  onSignInResolved = undefined;
});
afterAll(() => server.close());

describe("LoginButton", () => {
  it("recovers and shows a generic error after a network-level failure", async ({
    onTestFinished,
  }) => {
    const requestBody = vi.fn();
    const unhandledRejection = vi.fn();
    process.on("unhandledRejection", unhandledRejection);
    onTestFinished(() => {
      process.off("unhandledRejection", unhandledRejection);
    });
    server.use(
      http.post(signInUrl, async ({ request }) => {
        requestBody(await request.json());
        return HttpResponse.error();
      }),
    );
    render(<LoginButton />);

    fireEvent.click(
      screen.getByRole("button", { name: "Continue with Discord" }),
    );

    expect(
      await screen.findByRole("button", { name: "Continue with Discord" }),
    ).toBeEnabled();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
    expect(requestBody).toHaveBeenCalledWith({
      provider: "discord",
      callbackURL: "/guilds",
    });
    expect(screen.queryByText("Failed to fetch")).not.toBeInTheDocument();
    expect(unhandledRejection).not.toHaveBeenCalled();
  });

  it("recovers and shows the server message after a resolved error", async () => {
    const requestBody = vi.fn();
    server.use(
      http.post(signInUrl, async ({ request }) => {
        requestBody(await request.json());
        return HttpResponse.json(
          { code: "OAUTH_ERROR", message: "Discord unavailable" },
          { status: 503 },
        );
      }),
    );
    render(<LoginButton />);

    fireEvent.click(
      screen.getByRole("button", { name: "Continue with Discord" }),
    );

    expect(
      await screen.findByRole("button", { name: "Continue with Discord" }),
    ).toBeEnabled();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Discord unavailable",
    );
    expect(requestBody).toHaveBeenCalledWith({
      provider: "discord",
      callbackURL: "/guilds",
    });
  });

  it("uses the generic fallback for a resolved error without a message", async () => {
    server.use(
      http.post(signInUrl, () =>
        HttpResponse.json({ code: "OAUTH_ERROR" }, { status: 503 }),
      ),
    );
    render(<LoginButton />);

    fireEvent.click(
      screen.getByRole("button", { name: "Continue with Discord" }),
    );

    expect(
      await screen.findByRole("button", { name: "Continue with Discord" }),
    ).toBeEnabled();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again.",
    );
    expect(screen.queryByText("undefined")).not.toBeInTheDocument();
  });

  it("stays loading without an error after a successful response", async () => {
    const requestBody = vi.fn();
    const promiseResolved = vi.fn();
    onSignInResolved = promiseResolved;
    server.use(
      http.post(signInUrl, async ({ request }) => {
        requestBody(await request.json());
        return HttpResponse.json({
          redirect: false,
          url: "https://discord.com/oauth2/authorize?client_id=test",
        });
      }),
    );
    render(<LoginButton />);

    fireEvent.click(
      screen.getByRole("button", { name: "Continue with Discord" }),
    );

    await waitFor(() => expect(promiseResolved).toHaveBeenCalledOnce());
    expect(requestBody).toHaveBeenCalledWith({
      provider: "discord",
      callbackURL: "/guilds",
    });
    expect(
      screen.getByRole("button", { name: "Redirecting..." }),
    ).toBeDisabled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
