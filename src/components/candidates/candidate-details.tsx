import type { Candidate } from "@/generated/prisma/client";
import { BirthKind } from "@/generated/prisma/enums";
import { ageLabel, SIDE_LABELS } from "@/lib/candidates";
import { formatDayYear, formatHebrewDay } from "@/lib/format";

// Both calendars, the one it was given in first; an age alone has no date to show
function birthDateLabel({ birthDate, birthKind }: Candidate): string | null {
  if (!birthDate || birthKind === BirthKind.AGE) return null;
  const labels = [formatDayYear(birthDate), formatHebrewDay(birthDate)];
  return (birthKind === BirthKind.HEBREW ? labels.reverse() : labels).join(" · ");
}

// Key facts of a candidate as a compact definition list, skipping empty values
export function CandidateDetails({ candidate }: { candidate: Candidate }) {
  const rows: [string, string | null][] = [
    [candidate.birthKind === BirthKind.AGE ? "גיל (משוער)" : "גיל", ageLabel(candidate)],
    ["תאריך לידה", birthDateLabel(candidate)],
    ["גובה", candidate.heightCm ? `${candidate.heightCm} ס״מ` : null],
    ["עיר", candidate.city],
    ["כתובת", candidate.address],
    ["קהילה", candidate.community],
    [SIDE_LABELS[candidate.side].studies, candidate.occupation],
    ["מקצוע", candidate.profession],
    ["טלפון", candidate.phone],
    ["מייל", candidate.email],
  ];
  const filled = rows.filter((row): row is [string, string] => Boolean(row[1]));
  if (filled.length === 0) return null;

  return (
    <dl className="grid grid-cols-2 border-r-2 border-t-2 border-ink sm:grid-cols-4">
      {filled.map(([label, value]) => (
        <div key={label} className="border-b-2 border-l-2 border-ink p-3">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-1 font-medium" dir="auto">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
