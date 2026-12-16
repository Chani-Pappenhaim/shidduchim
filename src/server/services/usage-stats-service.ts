import "server-only";
import { average, countByMonth, daysBefore } from "@/lib/usage-stats";
import { db } from "@/server/db";

const SIGNUP_MONTHS = 6;

// Matchmakers who added or changed something since the given time, counted without saying who
async function countActiveMatchmakers(since: Date): Promise<number> {
  const byMatchmaker = { distinct: ["matchmakerId" as const], select: { matchmakerId: true } };
  const groups = await Promise.all([
    db.candidate.findMany({ where: { updatedAt: { gte: since } }, ...byMatchmaker }),
    db.introduction.findMany({ where: { updatedAt: { gte: since } }, ...byMatchmaker }),
    db.engagement.findMany({ where: { updatedAt: { gte: since } }, ...byMatchmaker }),
    db.reminder.findMany({ where: { createdAt: { gte: since } }, ...byMatchmaker }),
  ]);
  return new Set(groups.flat().map((row) => row.matchmakerId)).size;
}

// Site-wide totals for the admins: numbers only, no names, emails or records
export async function getUsageStats(now = new Date()) {
  const weekAgo = daysBefore(now, 7);
  const monthAgo = daysBefore(now, 30);
  const [matchmakers, newThisWeek, newThisMonth, activeThisWeek, activeThisMonth, candidates, introductions, meetings, engagements, reminders, feedback, signupDates] =
    await Promise.all([
      db.matchmaker.count(),
      db.matchmaker.count({ where: { createdAt: { gte: weekAgo } } }),
      db.matchmaker.count({ where: { createdAt: { gte: monthAgo } } }),
      countActiveMatchmakers(weekAgo),
      countActiveMatchmakers(monthAgo),
      db.candidate.count(),
      db.introduction.count(),
      db.meeting.count(),
      db.engagement.count(),
      db.reminder.count(),
      db.feedback.count(),
      db.matchmaker.findMany({ where: { createdAt: { gte: daysBefore(now, SIGNUP_MONTHS * 31) } }, select: { createdAt: true } }),
    ]);

  return {
    matchmakers: { total: matchmakers, newThisWeek, newThisMonth, activeThisWeek, activeThisMonth },
    totals: { candidates, introductions, meetings, engagements, reminders, feedback },
    candidatesPerMatchmaker: average(candidates, matchmakers),
    signupsByMonth: countByMonth(
      signupDates.map((row) => row.createdAt),
      now,
      SIGNUP_MONTHS,
    ),
  };
}

export type UsageStats = Awaited<ReturnType<typeof getUsageStats>>;
