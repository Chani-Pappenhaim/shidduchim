// Reads a comma-separated list of admin emails, ignoring case and blank entries
export function parseAdminEmails(value: string | undefined): Set<string> {
  return new Set(
    (value ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAdminEmail(email: string, admins: Set<string>): boolean {
  return admins.has(email.trim().toLowerCase());
}
