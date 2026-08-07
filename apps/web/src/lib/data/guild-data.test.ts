import { guildMember } from "@guild0/db/schema";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
}));

vi.mock("@guild0/db", () => ({
  db: {
    query: {
      guildMember: {
        findMany: mocks.findMany,
      },
    },
  },
}));

import { getUserGuildList } from "./guild-data";

describe("getUserGuildList", () => {
  beforeEach(() => {
    mocks.findMany.mockReset();
  });

  it("queries memberships with their guilds and returns the result unchanged", async () => {
    const userId = "user-123";
    const result = [{ membership: "sentinel" }];
    mocks.findMany.mockResolvedValue(result);

    await expect(getUserGuildList(userId)).resolves.toBe(result);
    expect(mocks.findMany).toHaveBeenCalledOnce();
    expect(mocks.findMany).toHaveBeenCalledWith({
      where: eq(guildMember.userId, userId),
      with: { guild: true },
    });
  });

  it("propagates query rejections unchanged", async () => {
    const error = new Error("database unavailable");
    mocks.findMany.mockRejectedValue(error);

    await expect(getUserGuildList("user-123")).rejects.toBe(error);
  });
});
