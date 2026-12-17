import { describe, expect, it } from "vitest";
import { feedbackAlertMail } from "./feedback-mail";

const APP = "https://shadchones.example";

describe("feedbackAlertMail", () => {
  it("names the sender and kind, keeps every line and links the page and the admin list", () => {
    const mail = feedbackAlertMail({ kind: "BUG", message: "הכפתור לא עובד\nבטלפון", page: "/reminders", senderName: "חנה" }, APP);
    expect(mail.subject).toBe("שדכונס: משהו לא עובד מחנה");
    expect(mail.text).toContain("הכפתור לא עובד");
    expect(mail.text).toContain("בטלפון");
    expect(mail.text).toContain(`${APP}/reminders`);
    expect(mail.text).toContain(`${APP}/admin/feedback`);
  });

  it("escapes the message in the HTML body", () => {
    const mail = feedbackAlertMail({ kind: "IDEA", message: "<script>x</script>", senderName: "לאה" }, APP);
    expect(mail.html).not.toContain("<script>");
    expect(mail.text).not.toContain("נשלח מהעמוד");
  });
});
