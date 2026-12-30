"use client";

import { type ChangeEvent, useState, type ReactNode } from "react";
import { saveCandidateAction } from "@/actions/candidates";
import type { Side } from "@/generated/prisma/enums";
import { isTaken, MANUAL_STATUSES, SIDE_LABELS, statusLabel } from "@/lib/candidates";
import { FILE_RULES, formatBytes, MAX_FORM_UPLOAD_BYTES, MAX_PHOTOS } from "@/lib/files";
import { fieldValue } from "@/lib/form-state";
import { cn } from "@/lib/cn";
import { LinkButton } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { BirthFields } from "./birth-fields";
import { SidePicker } from "./side-picker";
import type { EditableCandidate } from "@/server/services/candidate-service";
import { useFormAction } from "@/lib/use-form-action";

type Props = {
  // Preselected side; a new card can still switch, an existing one cannot
  side: Side;
  candidate?: EditableCandidate;
  cancelHref: string;
};

// Group of fields on a dense grid, with its title hidden where the page already shows what it is, so the whole form fits on about one screen
function Fieldset({ legend, legendHidden, className, children }: { legend: string; legendHidden?: boolean; className: string; children: ReactNode }) {
  return (
    <fieldset className={cn("grid gap-x-4 gap-y-3", className)}>
      <legend className={legendHidden ? "sr-only" : "mb-1 font-display text-2xl"}>{legend}</legend>
      {children}
    </fieldset>
  );
}

// Stops a form whose files are together too large for one request, with a message on the photo field
function checkUploadSize(event: ChangeEvent<HTMLInputElement>) {
  const inputs = [...event.target.form!.querySelectorAll<HTMLInputElement>("input[type=file]")];
  const total = inputs.flatMap((input) => [...(input.files ?? [])]).reduce((sum, file) => sum + file.size, 0);
  const message = total > MAX_FORM_UPLOAD_BYTES ? `הקבצים יחד גדולים מ-${formatBytes(MAX_FORM_UPLOAD_BYTES)}. אפשר להוסיף חלק מהם אחרי השמירה` : "";
  inputs.find((input) => input.name === "photo")?.setCustomValidity(message);
}

export function CandidateForm({ side: initialSide, candidate, cancelHref }: Props) {
  const [side, setSide] = useState(initialSide);
  const [state, action] = useFormAction(saveCandidateAction);
  const errors = state.fieldErrors;
  // Set for a new card too, once it was saved without its files, so another try does not create a second card
  const savedId = candidate?.id ?? state.values?.candidateId;
  const value = (name: keyof EditableCandidate) => fieldValue(state, name, candidate?.[name] as string | number | null | undefined);
  const photoCount = candidate?.files.filter((f) => f.kind === "PHOTO").length ?? 0;
  const resume = candidate?.files.find((f) => f.kind === "RESUME");
  const photoLimit = `עד ${MAX_PHOTOS} תמונות, ${formatBytes(FILE_RULES.PHOTO.maxBytes)} כל אחת`;
  const photoHint = photoCount > 0 ? `קיימות: ${photoCount} · החדשות יתווספו · ${photoLimit}` : `אפשר לבחור כמה יחד, הראשונה תהיה הראשית · ${photoLimit}`;
  const resumeLimit = `עד ${formatBytes(FILE_RULES.RESUME.maxBytes)}`;
  const resumeHint = resume ? `קיים: ${resume.originalName} · בחירת קובץ חדש תחליף אותו · ${resumeLimit}` : resumeLimit;

  return (
    <form action={action} className="flex flex-col gap-4">
      {savedId ? (
        <>
          <input type="hidden" name="side" value={side} />
          <input type="hidden" name="candidateId" value={savedId} />
        </>
      ) : (
        <SidePicker side={side} onChange={setSide} />
      )}
      <Fieldset legend="פרטים" legendHidden className="grid-cols-2 lg:grid-cols-4">
        <TextField label="שם פרטי" name="firstName" required defaultValue={value("firstName")} error={errors?.firstName} />
        <TextField label="שם משפחה" name="lastName" required defaultValue={value("lastName")} error={errors?.lastName} />
        <BirthFields state={state} saved={candidate} />
        <TextField label="גובה (ס״מ)" name="heightCm" type="number" inputMode="numeric" defaultValue={value("heightCm")} error={errors?.heightCm} />
        <TextField label="עיר" name="city" defaultValue={value("city")} error={errors?.city} />
        <TextField label="כתובת מדויקת" name="address" autoComplete="off" defaultValue={value("address")} error={errors?.address} />
        <TextField label="קהילה / חוג" name="community" defaultValue={value("community")} error={errors?.community} />
        <TextField label={SIDE_LABELS[side].studies} name="occupation" defaultValue={value("occupation")} error={errors?.occupation} />
        {side === "FEMALE" && <TextField label="מקצוע" name="profession" defaultValue={value("profession")} error={errors?.profession} />}
        {candidate && isTaken(candidate.status) ? (
          <TextField
            label="סטטוס"
            name="statusShown"
            disabled
            value={statusLabel(candidate.status, side)}
            hint="נקבע לפי האירוסין בכרטיס"
          />
        ) : (
          <SelectField label="סטטוס" name="status" defaultValue={value("status") || "AVAILABLE"} error={errors?.status}>
            {MANUAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status, side)}
              </option>
            ))}
          </SelectField>
        )}
        <TextField label="טלפון" name="phone" type="tel" dir="ltr" defaultValue={value("phone")} error={errors?.phone} />
        <TextField label="מייל" name="email" type="email" dir="ltr" defaultValue={value("email")} error={errors?.email} />
        <TextField
          label="תמונות לרזומה"
          name="photo"
          type="file"
          multiple
          onChange={checkUploadSize}
          className="col-span-2 lg:col-span-1"
          accept={FILE_RULES.PHOTO.mimeTypes.join(",")}
          hint={photoHint}
          error={errors?.photo}
        />
        <TextField
          label="קובץ רזומה"
          name="resume"
          type="file"
          onChange={checkUploadSize}
          className="col-span-2 lg:col-span-1"
          accept={FILE_RULES.RESUME.mimeTypes.join(",")}
          hint={resumeHint}
          error={errors?.resume}
        />
      </Fieldset>

      <Fieldset legend="רקע" className="md:grid-cols-3">
        <TextAreaField
          label={`על ה${SIDE_LABELS[side].one}`}
          name="about"
          defaultValue={value("about")}
          rows={2}
          error={errors?.about}
        />
        <TextAreaField label="מה מחפשים" name="lookingFor" rows={2} defaultValue={value("lookingFor")} error={errors?.lookingFor} />
        <TextAreaField label="פרטי משפחה" name="parentsInfo" rows={2} defaultValue={value("parentsInfo")} error={errors?.parentsInfo} />
      </Fieldset>

      <FormMessage message={state.error} />
      <div className="flex flex-wrap gap-3 border-t-2 border-ink pt-4">
        <SubmitButton arrow>
          {savedId ? "שמירת שינויים" : "יצירת כרטיס"}
        </SubmitButton>
        <LinkButton href={cancelHref} variant="secondary">
          ביטול
        </LinkButton>
      </div>
    </form>
  );
}
