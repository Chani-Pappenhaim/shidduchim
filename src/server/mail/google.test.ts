import { afterEach, describe, expect, it, vi } from "vitest";
import { isProposalMailEnabled } from "./google";

const env = vi.hoisted(() => ({}) as Record<string, string | undefined>);
vi.mock("@/server/env", () => ({ env }));

afterEach(() => {
  vi.unstubAllEnvs();
  delete env.GOOGLE_CLIENT_ID;
  delete env.GOOGLE_CLIENT_SECRET;
});

describe("isProposalMailEnabled", () => {
  it("stays off on the live site until Google is configured", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(isProposalMailEnabled()).toBe(false);
    env.GOOGLE_CLIENT_ID = "id";
    env.GOOGLE_CLIENT_SECRET = "secret";
    expect(isProposalMailEnabled()).toBe(true);
  });

  it("is always on in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(isProposalMailEnabled()).toBe(true);
  });
});
