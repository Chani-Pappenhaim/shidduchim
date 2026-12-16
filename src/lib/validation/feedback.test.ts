import { describe, expect, it } from "vitest";
import { feedbackSchema } from "./feedback";

describe("feedbackSchema", () => {
  it("accepts a message with its kind and page", () => {
    expect(feedbackSchema.parse({ kind: "BUG", message: " הכפתור לא עובד ", page: "/candidates/abc" })).toEqual({
      kind: "BUG",
      message: "הכפתור לא עובד",
      page: "/candidates/abc",
    });
  });

  it("rejects an empty message and an unknown kind", () => {
    const result = feedbackSchema.safeParse({ kind: "SPAM", message: "  " });
    expect(result.success).toBe(false);
  });

  it("drops a page that is not a path on this site", () => {
    expect(feedbackSchema.parse({ kind: "IDEA", message: "רעיון", page: "https://evil.example" }).page).toBeUndefined();
  });
});
