import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const example = parse(readFileSync(".env.example"));

// The environment is validated once per module load, so each test loads it anew
async function loadEnv(vars: Record<string, string>) {
  for (const [key, value] of Object.entries(vars)) vi.stubEnv(key, value);
  return import("./env");
}

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllEnvs());

describe("env", () => {
  it("accepts the example file as it is, with its empty settings unset", async () => {
    const { env } = await loadEnv({ ...example, NODE_ENV: "development" });
    expect(env.S3_ENDPOINT).toBeUndefined();
    expect(env.APP_URL).toBe("http://localhost:3000");
  });

  it("refuses the example secrets in production", async () => {
    const { env } = await loadEnv({ ...example, CRON_SECRET: "x", NODE_ENV: "production" });
    expect(() => env.APP_URL).toThrow(/Production needs real/);
  });
});
