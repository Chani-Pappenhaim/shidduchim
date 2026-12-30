"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FileKind } from "@/generated/prisma/enums";
import { formValues, parseForm, type FormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";
import { candidateSchema } from "@/lib/validation/candidate";
import { requireMatchmakerId } from "@/server/auth/session";
import { assertPhotoRoom, InvalidFileError, uploadCandidateFile, validateFile } from "@/server/services/candidate-file-service";
import { createCandidate, deleteCandidate, updateCandidate } from "@/server/services/candidate-service";

const FILE_FIELDS: Record<FileKind, string> = { PHOTO: "photo", RESUME: "resume" };

// Collects the non-empty uploads from the form, keyed by file kind
function pickFiles(formData: FormData): [FileKind, File][] {
  return (Object.entries(FILE_FIELDS) as [FileKind, string][])
    .flatMap(([kind, field]) => formData.getAll(field).map((entry): [FileKind, FormDataEntryValue] => [kind, entry]))
    .filter((entry): entry is [FileKind, File] => entry[1] instanceof File && entry[1].size > 0);
}

async function fileErrors(matchmakerId: string, candidateId: string | null, files: [FileKind, File][]): Promise<Record<string, string[]> | null> {
  let field = FILE_FIELDS.PHOTO;
  try {
    await assertPhotoRoom(matchmakerId, candidateId, files.filter(([kind]) => kind === "PHOTO").length);
    for (const [kind, file] of files) {
      field = FILE_FIELDS[kind];
      validateFile(kind, file);
    }
    return null;
  } catch (error) {
    if (error instanceof InvalidFileError) return { [field]: [error.message] };
    throw error;
  }
}

// Saves each file on its own, so one that fails does not stop the others. Returns the names of those that failed
async function uploadFiles(matchmakerId: string, candidateId: string, files: [FileKind, File][]): Promise<string[]> {
  const failed: string[] = [];
  for (const [kind, file] of files) {
    try {
      await uploadCandidateFile(matchmakerId, candidateId, kind, file);
    } catch (error) {
      console.error("[candidate] file not saved", error);
      failed.push(file.name);
    }
  }
  return failed;
}

export async function saveCandidateAction(_: FormState, formData: FormData): Promise<FormState> {
  const matchmakerId = await requireMatchmakerId();
  const candidateId = String(formData.get("candidateId") ?? "") || null;
  const parsed = parseForm(candidateSchema, formData);
  if (!parsed.ok) return parsed.state;
  const files = pickFiles(formData);
  const invalid = await fileErrors(matchmakerId, candidateId, files);
  if (invalid) return { error: "יש לתקן את הקבצים המסומנים", fieldErrors: invalid, values: formValues(formData) };

  const { id } = candidateId
    ? await updateCandidate(matchmakerId, candidateId, parsed.data)
    : await createCandidate(matchmakerId, parsed.data);
  const failed = await uploadFiles(matchmakerId, id, files);

  revalidatePath("/candidates");
  if (failed.length > 0) {
    return { error: `הפרטים נשמרו, אבל לא הצלחנו לשמור: ${failed.join(", ")}. אפשר לבחור שוב ולשמור`, values: { ...formValues(formData), candidateId: id } };
  }
  redirect(routes.candidate(id));
}

export async function deleteCandidateAction(candidateId: string) {
  const matchmakerId = await requireMatchmakerId();
  const { side } = await deleteCandidate(matchmakerId, candidateId);
  revalidatePath("/candidates");
  redirect(routes.candidates(side));
}
