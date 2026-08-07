import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  headers: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@guild0/auth", () => ({
  auth: {
    api: {
      getSession: mocks.getSession,
    },
  },
}));

vi.mock("next/headers", () => ({
  headers: mocks.headers,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

import { requireSession } from "./session";

describe("requireSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a truthy session unchanged", async () => {
    const requestHeaders = new Headers({ cookie: "session=test" });
    const session = {
      user: { id: "user-123" },
      session: { id: "session-123" },
    };
    mocks.headers.mockResolvedValue(requestHeaders);
    mocks.getSession.mockResolvedValue(session);

    await expect(requireSession()).resolves.toBe(session);
    expect(mocks.headers).toHaveBeenCalledOnce();
    expect(mocks.getSession).toHaveBeenCalledWith({ headers: requestHeaders });
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("redirects to login when the session is falsy", async () => {
    mocks.headers.mockResolvedValue(new Headers());
    mocks.getSession.mockResolvedValue(null);

    await requireSession();

    expect(mocks.redirect).toHaveBeenCalledOnce();
    expect(mocks.redirect).toHaveBeenCalledWith("/login");
  });
});
