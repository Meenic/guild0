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

beforeAll(async () => {
  server.listen({ onUnhandledRequest: "error" });
  ({ LoginButton } = await import("./login-button"));
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

describe("LoginButton", () => {
  // These tests document known bug BUG-001 and should be updated or removed when it is fixed.
  it("stays loading after a network-level failure", async ({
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

    await expect.poll(() => unhandledRejection).toHaveBeenCalledOnce();
    expect(unhandledRejection.mock.calls[0]?.[0]).toBeInstanceOf(Error);
    expect(requestBody).toHaveBeenCalledWith({
      provider: "discord",
      callbackURL: "/guilds",
    });
    expect(
      screen.getByRole("button", { name: "Redirecting..." }),
    ).toBeDisabled();
  });

  // These tests document known bug BUG-001 and should be updated or removed when it is fixed.
  it("silently stays loading after a resolved error response", async () => {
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

    await waitFor(() => {
      expect(requestBody).toHaveBeenCalledWith({
        provider: "discord",
        callbackURL: "/guilds",
      });
    });
    expect(
      screen.getByRole("button", { name: "Redirecting..." }),
    ).toBeDisabled();
    expect(screen.queryByText("Discord unavailable")).not.toBeInTheDocument();
  });
});
