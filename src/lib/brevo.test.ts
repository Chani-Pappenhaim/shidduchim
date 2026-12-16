import { describe, expect, it } from "vitest";
import { brevoMailBody, parseAddress } from "./brevo";

describe("parseAddress", () => {
  it("reads a display name and an address", () => {
    expect(parseAddress("שדכונס <no-reply@example.com>")).toEqual({ name: "שדכונס", email: "no-reply@example.com" });
    expect(parseAddress('"שדכונס" <no-reply@example.com>')).toEqual({ name: "שדכונס", email: "no-reply@example.com" });
  });

  it("reads a bare address", () => {
    expect(parseAddress(" rachel@example.com ")).toEqual({ email: "rachel@example.com" });
    expect(parseAddress("<rachel@example.com>")).toEqual({ email: "rachel@example.com" });
  });
});

describe("brevoMailBody", () => {
  it("sends the text, and the html and reply address only when given", () => {
    expect(brevoMailBody({ to: "leah@example.com", subject: "שלום", text: "גוף" }, "שדכונס <a@example.com>")).toEqual({
      sender: { name: "שדכונס", email: "a@example.com" },
      to: [{ email: "leah@example.com" }],
      subject: "שלום",
      textContent: "גוף",
    });
    const full = brevoMailBody({ to: "leah@example.com", subject: "s", text: "t", html: "<p>t</p>", replyTo: "r@example.com" }, "a@example.com");
    expect(full).toMatchObject({ htmlContent: "<p>t</p>", replyTo: { email: "r@example.com" } });
  });
});
