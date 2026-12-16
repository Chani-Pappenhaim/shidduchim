import "server-only";
import { notFound } from "next/navigation";
import { isAdminEmail, parseAdminEmails } from "@/lib/admin";
import { env } from "@/server/env";
import { getMatchmakerProfile } from "@/server/services/matchmaker-service";
import { requireMatchmakerId } from "./session";

export function isAdmin(email: string): boolean {
  return isAdminEmail(email, parseAdminEmails(env.ADMIN_EMAILS));
}

// Admin pages answer "not found" to everyone else, so their existence is not revealed
export async function requireAdmin(): Promise<void> {
  const { email } = await getMatchmakerProfile(await requireMatchmakerId());
  if (!isAdmin(email)) notFound();
}
