import { afterEach, describe, expect, it, vi } from "vitest";
import { isSystemMailEnabled, sendSystemMail } from "./system-mailer";

const env = vi.hoisted(() => ({ BREVO_API_KEY: undefined as string | undefined, MAIL_FROM: "שדכונס <no-reply@example.com>" }));
vi.mock("@/server/env", () => ({ env }));

const message = { to: "rachel@example.com", subject: "קוד כניסה", text: "הקוד הסודי 123456" };

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  env.BREVO_API_KEY = undefined;
});

describe("sendSystemMail", () => {
  it("posts the message to Brevo with the API key", async () => {
    env.BREVO_API_KEY = "test-key";
    const fetchMock = vi.fn(async () => new Response("{}", { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendSystemMail(message);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect((init.headers as Record<string, string>)["api-key"]).toBe("test-key");
    expect(JSON.parse(init.body as string)).toMatchObject({ to: [{ email: "rachel@example.com" }], textContent: message.text });
  });

  it("fails loudly when Brevo refuses", async () => {
    env.BREVO_API_KEY = "test-key";
    vi.stubGlobal("fetch", vi.fn(async () => new Response("bad sender", { status: 400 })));
    await expect(sendSystemMail(message)).rejects.toThrow(/400/);
  });

  it("never writes the body to the production log when the key is missing", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    await sendSystemMail(message);
    expect(logged).toHaveBeenCalledOnce();
    expect(String(logged.mock.calls[0][0])).not.toContain("123456");
    expect(String(logged.mock.calls[0][0])).not.toContain("rachel@example.com");
  });

  it("prints the whole message in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const printed = vi.spyOn(console, "info").mockImplementation(() => {});
    await sendSystemMail(message);
    expect(String(printed.mock.calls[0][0])).toContain("123456");
  });
});

describe("isSystemMailEnabled", () => {
  it("is on only once a Brevo key is set", () => {
    expect(isSystemMailEnabled()).toBe(false);
    env.BREVO_API_KEY = "test-key";
    expect(isSystemMailEnabled()).toBe(true);
  });
});
