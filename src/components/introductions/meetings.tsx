import { deleteMeetingAction } from "@/actions/introductions";
import { formatDate } from "@/lib/format";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { ActionForm } from "@/components/ui/action-form";

type Meeting = { id: string; date: Date; location: string | null; summary: string | null };

// Meetings of the couple so far, newest first
export function Meetings({ introductionId, meetings }: { introductionId: string; meetings: Meeting[] }) {
  if (meetings.length === 0) return <p className="text-sm text-muted">עוד לא נרשמו פגישות.</p>;
  return (
    <ol className="flex flex-col gap-3">
      {meetings.map((meeting, index) => (
        <li key={meeting.id} className="flex gap-4 border-2 border-ink p-3">
          <span className="font-display text-4xl leading-none">{meetings.length - index}</span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="font-medium">
              {formatDate(meeting.date)}
              {meeting.location && <span className="text-muted"> · {meeting.location}</span>}
            </p>
            {meeting.summary && <p className="whitespace-pre-line text-sm">{meeting.summary}</p>}
          </div>
          <ActionForm action={deleteMeetingAction}>
            <input type="hidden" name="introductionId" value={introductionId} />
            <input type="hidden" name="meetingId" value={meeting.id} />
            <ConfirmSubmit
              message="למחוק את הפגישה?"
              variant="ghost"
              size="sm"
              pendingLabel="מוחק…"
              aria-label={`מחיקה: פגישה מ-${formatDate(meeting.date)}`}
              className="text-xs text-muted"
            >
              מחיקה
            </ConfirmSubmit>
          </ActionForm>
        </li>
      ))}
    </ol>
  );
}
