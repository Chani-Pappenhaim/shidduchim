import { redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyFormState, type FormState } from "./form-state";
import { guardAction } from "./guarded-action";

function form(entries: Record<string, string | File>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(entries)) data.set(name, value);
  return data;
}

const failing = guardAction<FormState>(async () => {
  throw new Error("An unexpected response was received from the server.");
});

describe("guarded form action", () => {
  beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("turns an unexpected failure into a message and keeps what was typed", async () => {
    const state = await failing(emptyFormState, form({ firstName: "דוד", about: "טקסט ארוך" }));
    expect(state.error).toContain("הפעולה לא הושלמה");
    expect(state.values).toEqual({ firstName: "דוד", about: "טקסט ארוך" });
  });

  it("never gives back a password", async () => {
    const state = await failing(emptyFormState, form({ email: "a@b.co", password: "secret-1" }));
    expect(state.values).toEqual({ email: "a@b.co" });
  });

  it("does not show technical details", async () => {
    expect((await failing(emptyFormState, form({}))).error).not.toMatch(/[a-z]/i);
  });

  it("says when there is no internet connection", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect((await failing(emptyFormState, form({}))).error).toContain("אין כרגע חיבור לאינטרנט");
  });

  it("asks to pick files again only when files were picked", async () => {
    const again = "את הקבצים צריך לבחור מחדש";
    expect((await failing(emptyFormState, form({ resume: new File(["x"], "resume.pdf") }))).error).toContain(again);
    expect((await failing(emptyFormState, form({ resume: new File([], "") }))).error).not.toContain(again);
  });

  it("keeps what was typed when the action refuses it without values", async () => {
    const refusing = guardAction<FormState>(async () => ({ error: "כבר רשומים אירוסין בכרטיס הזה" }));
    expect(await refusing(emptyFormState, form({ note: "הערה" }))).toEqual({ error: "כבר רשומים אירוסין בכרטיס הזה", values: { note: "הערה" } });
  });

  it("prefers the values the action returned", async () => {
    const refusing = guardAction<FormState>(async () => ({ error: "שגיאה", values: { candidateId: "c1" } }));
    expect((await refusing(emptyFormState, form({ candidateId: "" }))).values).toEqual({ candidateId: "c1" });
  });

  it("leaves a success as it is", async () => {
    expect(await guardAction<FormState>(async () => ({ success: "נשמר" }))(emptyFormState, form({ note: "הערה" }))).toEqual({ success: "נשמר" });
  });

  it("lets a redirect of the action through", async () => {
    const redirecting = guardAction<FormState>(async () => redirect("/candidates"));
    await expect(redirecting(emptyFormState, form({}))).rejects.toMatchObject({ digest: expect.stringContaining("NEXT_REDIRECT") });
  });
});
