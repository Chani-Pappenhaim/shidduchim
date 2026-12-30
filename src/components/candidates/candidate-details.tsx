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

type Fact = { label: string; value: string | null; href?: string };

// Key facts of a candidate in one wrapping line, skipping empty values
export function CandidateDetails({ candidate }: { candidate: Candidate }) {
  const facts: Fact[] = [
    { label: candidate.birthKind === BirthKind.AGE ? "גיל (משוער)" : "גיל", value: ageLabel(candidate) },
    { label: "תאריך לידה", value: birthDateLabel(candidate) },
    { label: "גובה", value: candidate.heightCm ? `${candidate.heightCm} ס״מ` : null },
    { label: "עיר", value: candidate.city },
    { label: "כתובת", value: candidate.address },
    { label: "קהילה", value: candidate.community },
    { label: SIDE_LABELS[candidate.side].studies, value: candidate.occupation },
    { label: "מקצוע", value: candidate.profession },
    { label: "טלפון", value: candidate.phone, href: `tel:${candidate.phone}` },
    { label: "מייל", value: candidate.email, href: `mailto:${candidate.email}` },
  ];
  const filled = facts.filter((fact) => fact.value);
  if (filled.length === 0) return null;

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2">
      {filled.map(({ label, value, href }) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="break-words font-medium" dir="auto">
            {href ? (
              <a href={href} dir="ltr" className="inline-block min-h-6 underline underline-offset-4 hover:bg-lime">
                {value}
              </a>
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
