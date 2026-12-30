import { deleteFileAction, setPrimaryPhotoAction } from "@/actions/candidate-files";
import type { CandidateFile } from "@/generated/prisma/client";
import { routes } from "@/lib/routes";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { SubmitButton } from "@/components/ui/submit-button";
import { ActionForm } from "@/components/ui/action-form";

// All photos of a candidate, main one first, with the choice of which is the main
export function CandidatePhotos({ candidateId, photos }: { candidateId: string; photos: CandidateFile[] }) {
  if (photos.length === 0) return null;
  return (
    <ul className="grid grid-cols-3 gap-2" aria-label="תמונות">
      {photos.map((photo, index) => (
        <li key={photo.id} className="flex flex-col border-2 border-ink">
          <a href={routes.file(photo.id)} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden bg-mist">
            {/* Served from an authenticated route, so the image optimizer cannot fetch it */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={routes.file(photo.id)} alt={`תמונה ${index + 1}, פתיחה בגודל מלא`} className="h-full w-full object-cover" loading="lazy" />
          </a>
          <div className="flex min-h-10 items-center justify-between border-t-2 border-ink px-1">
            {photo.isPrimary ? (
              <span className="bg-lime px-1.5 text-sm font-medium">ראשית</span>
            ) : (
              <ActionForm action={setPrimaryPhotoAction.bind(null, candidateId, photo.id)}>
                <SubmitButton variant="ghost" size="sm" pendingLabel="…" className="text-sm" aria-label={`הפיכת תמונה ${index + 1} לראשית`}>
                  לראשית
                </SubmitButton>
              </ActionForm>
            )}
            <ActionForm action={deleteFileAction.bind(null, candidateId, photo.id)}>
              <ConfirmSubmit message="למחוק את התמונה?" variant="ghost" size="sm" pendingLabel="…" className="px-1" aria-label={`מחיקת תמונה ${index + 1}`}>
                ✕
              </ConfirmSubmit>
            </ActionForm>
          </div>
        </li>
      ))}
    </ul>
  );
}
