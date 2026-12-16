import { NextResponse } from "next/server";
import { isCronRequest } from "@/server/auth/cron";
import { sendDailyDigests } from "@/server/services/digest-service";
import { promoteDueWeddings } from "@/server/services/engagement-service";
import { encryptOldData } from "@/server/services/encryption-backfill-service";
import { pruneExpiredPasswordResets } from "@/server/services/password-reset-service";
import { pruneRateLimits } from "@/server/rate-limit";

export const dynamic = "force-dynamic";

// Daily job: marks couples married on their wedding day, emails each matchmaker's digest, drops stale counters and reset links
// and encrypts data saved before encryption existed
export async function GET(request: Request) {
  if (!isCronRequest(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const married = await promoteDueWeddings();
  const digests = await sendDailyDigests();
  const prunedRateLimits = await pruneRateLimits();
  const prunedPasswordResets = await pruneExpiredPasswordResets();
  const encrypted = await encryptOldData();
  return NextResponse.json({ married, digests, prunedRateLimits, prunedPasswordResets, encrypted });
}
