import { deleteNoteAction } from "@/actions/notes";
import { formatDateTime } from "@/lib/format";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { ActionForm } from "@/components/ui/action-form";

type Note = { id: string; body: string; createdAt: Date };

// Private notes visible only to the matchmaker, never to the candidate
export function CandidateNotes({ candidateId, notes }: { candidateId: string; notes: Note[] }) {
  if (notes.length === 0) return <p className="text-sm text-muted">רק את/ה רואה את ההערות.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {notes.map((note) => (
        <li key={note.id} className="border-r-4 border-lime bg-mist px-4 py-2">
          <p className="whitespace-pre-line">{note.body}</p>
          <div className="mt-1 flex items-center justify-between text-xs text-muted">
            <time dateTime={note.createdAt.toISOString()}>{formatDateTime(note.createdAt)}</time>
            <ActionForm action={deleteNoteAction}>
              <input type="hidden" name="candidateId" value={candidateId} />
              <input type="hidden" name="noteId" value={note.id} />
              <ConfirmSubmit
                message="למחוק את ההערה?"
                variant="ghost"
                size="sm"
                pendingLabel="מוחק…"
                aria-label={`מחיקה: הערה מ-${formatDateTime(note.createdAt)}`}
                className="text-xs text-muted"
              >
                מחיקה
              </ConfirmSubmit>
            </ActionForm>
          </div>
        </li>
      ))}
    </ul>
  );
}
