"use client";

import { useActionState, useState, type ReactNode } from "react";
import { saveCandidateAction } from "@/actions/candidates";
import type { Side } from "@/generated/prisma/enums";
import { isTaken, MANUAL_STATUSES, SIDE_LABELS, statusLabel } from "@/lib/candidates";
import { FILE_RULES, formatBytes } from "@/lib/files";
import { emptyFormState, fieldValue } from "@/lib/form-state";
import { toDateInputValue } from "@/lib/format";
import { cn } from "@/lib/cn";
import { LinkButton } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { SidePicker } from "./side-picker";
import type { EditableCandidate } from "@/server/services/candidate-service";

type Props = {
  // Preselected side; a new card can still switch, an existing one cannot
  side: Side;
  candidate?: EditableCandidate;
  cancelHref: string;
};

// Group of fields on a dense grid, so the whole form fits on about one screen
function Fieldset({ legend, className, children }: { legend: string; className: string; children: ReactNode }) {
  return (
    <fieldset className={cn("grid gap-x-4 gap-y-3", className)}>
      <legend className="mb-1 font-display text-2xl">{legend}</legend>
      {children}
    </fieldset>
  );
}

export function CandidateForm({ side: initialSide, candidate, cancelHref }: Props) {
  const [side, setSide] = useState(initialSide);
  const [state, action] = useActionState(saveCandidateAction, emptyFormState);
  const errors = state.fieldErrors;
  const value = (name: keyof EditableCandidate) => fieldValue(state, name, candidate?.[name] as string | number | null | undefined);
  const currentFile = (kind: keyof typeof FILE_RULES) => candidate?.files.find((f) => f.kind === kind);
  const fileHint = (kind: keyof typeof FILE_RULES) => {
    const current = currentFile(kind);
    const limit = `עד ${formatBytes(FILE_RULES[kind].maxBytes)}`;
    return current ? `קיים: ${current.originalName} · בחירת קובץ חדש תחליף אותו · ${limit}` : limit;
  };

  return (
    <form action={action} className="flex flex-col gap-5">
      {candidate ? (
        <>
          <input type="hidden" name="side" value={side} />
          <input type="hidden" name="candidateId" value={candidate.id} />
        </>
      ) : (
        <SidePicker side={side} onChange={setSide} />
      )}
      <FormMessage message={state.error} />

      <Fieldset legend="פרטים" className="grid-cols-2 lg:grid-cols-4">
        <TextField label="שם פרטי" name="firstName" required defaultValue={value("firstName")} error={errors?.firstName} />
        <TextField label="שם משפחה" name="lastName" required defaultValue={value("lastName")} error={errors?.lastName} />
        <TextField
          label="תאריך לידה"
          name="birthDate"
          type="date"
          defaultValue={state.values?.birthDate ?? toDateInputValue(candidate?.birthDate)}
          error={errors?.birthDate}
        />
        <TextField label="גובה (ס״מ)" name="heightCm" type="number" inputMode="numeric" defaultValue={value("heightCm")} error={errors?.heightCm} />
        <TextField label="עיר" name="city" defaultValue={value("city")} error={errors?.city} />
        <TextField label="קהילה / חוג" name="community" defaultValue={value("community")} error={errors?.community} />
        <TextField label={SIDE_LABELS[side].studies} name="occupation" defaultValue={value("occupation")} error={errors?.occupation} />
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
          label="תמונה לרזומה"
          name="photo"
          type="file"
          className="col-span-2 lg:col-span-1"
          accept={FILE_RULES.PHOTO.mimeTypes.join(",")}
          hint={fileHint("PHOTO")}
          error={errors?.photo}
        />
        <TextField
          label="קובץ רזומה"
          name="resume"
          type="file"
          className="col-span-2 lg:col-span-1"
          accept={FILE_RULES.RESUME.mimeTypes.join(",")}
          hint={fileHint("RESUME")}
          error={errors?.resume}
        />
      </Fieldset>

      <Fieldset legend="רקע" className="md:grid-cols-3">
        <TextAreaField
          label={`על ה${SIDE_LABELS[side].one}`}
          name="about"
          defaultValue={value("about")}
          rows={3}
          error={errors?.about}
        />
        <TextAreaField label="מה מחפשים" name="lookingFor" rows={3} defaultValue={value("lookingFor")} error={errors?.lookingFor} />
        <TextAreaField label="פרטי משפחה" name="parentsInfo" rows={3} defaultValue={value("parentsInfo")} error={errors?.parentsInfo} />
      </Fieldset>

      <div className="flex flex-wrap gap-3 border-t-2 border-ink pt-4">
        <SubmitButton arrow>
          {candidate ? "שמירת שינויים" : "יצירת כרטיס"}
        </SubmitButton>
        <LinkButton href={cancelHref} variant="secondary">
          ביטול
        </LinkButton>
      </div>
    </form>
  );
}
