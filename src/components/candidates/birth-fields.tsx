"use client";

import { useState } from "react";
import { BirthKind } from "@/generated/prisma/enums";
import { BIRTH_KIND_LABELS, MAX_AGE, MIN_AGE } from "@/lib/birth";
import { ageFrom } from "@/lib/candidates";
import type { FormState } from "@/lib/form-state";
import { toDateInputValue } from "@/lib/format";
import { HEBREW_DAYS, HEBREW_MONTHS, hebrewBirthYears, toHebrewDate } from "@/lib/hebrew-date";
import { control, describeField, SelectField, TextField } from "@/components/ui/field";

type Props = { state: FormState; saved?: { birthKind: BirthKind; birthDate: Date | null } };

type PartProps = { name: string; label: string; value: string; options: readonly { value: string | number; label: string }[]; invalid?: string[] };

function HebrewPart({ name, label, value, options, invalid }: PartProps) {
  return (
    // Remounted when the submitted value changes, so a rejected form keeps the choice
    <select key={value} id={name} name={name} defaultValue={value} aria-label={label} {...describeField("hebrewDay", { error: invalid })} className={`${control} h-12 min-w-0 px-1.5`}>
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

// Birth as a civil date, a Hebrew date or just an age. Two cells of the surrounding form grid
export function BirthFields({ state, saved }: Props) {
  const savedKind = saved?.birthKind ?? BirthKind.DATE;
  const [kind, setKind] = useState<BirthKind>(savedKind);
  const errors = state.fieldErrors;
  const date = saved?.birthDate;
  const hebrew = date && saved.birthKind !== BirthKind.AGE ? toHebrewDate(date) : undefined;
  const submitted = (name: string, fallback?: string | number | null) => state.values?.[name] ?? String(fallback ?? "");
  const defaultKind = submitted("birthKind", savedKind);

  return (
    <>
      <SelectField label="גיל או תאריך לידה" name="birthKind" defaultValue={defaultKind} onChange={(event) => setKind(event.target.value as BirthKind)}>
        {Object.values(BirthKind).map((option) => (
          <option key={option} value={option}>
            {BIRTH_KIND_LABELS[option]}
          </option>
        ))}
      </SelectField>
      {kind === BirthKind.DATE && (
        <TextField
          label="תאריך לידה"
          name="birthDate"
          type="date"
          defaultValue={submitted("birthDate", saved?.birthKind === BirthKind.AGE ? "" : toDateInputValue(date))}
          error={errors?.birthDate}
        />
      )}
      {kind === BirthKind.AGE && (
        <TextField label="גיל" name="age" type="number" inputMode="numeric" min={MIN_AGE} max={MAX_AGE} defaultValue={submitted("age", ageFrom(date))} error={errors?.age} />
      )}
      {kind === BirthKind.HEBREW && (
        <fieldset className="col-span-2 flex flex-col gap-1.5 lg:col-span-1">
          <legend className="mb-1.5 text-sm font-medium">תאריך לידה עברי</legend>
          <div className="grid grid-cols-[4fr_5fr_5fr] gap-1.5">
            <HebrewPart name="hebrewDay" label="יום" value={submitted("hebrewDay", hebrew?.day)} options={HEBREW_DAYS} invalid={errors?.hebrewDay} />
            <HebrewPart name="hebrewMonth" label="חודש" value={submitted("hebrewMonth", hebrew?.month)} options={HEBREW_MONTHS} invalid={errors?.hebrewDay} />
            <HebrewPart name="hebrewYear" label="שנה" value={submitted("hebrewYear", hebrew?.year)} options={hebrewBirthYears(MIN_AGE, MAX_AGE)} invalid={errors?.hebrewDay} />
          </div>
          {errors?.hebrewDay && (
            <p id="hebrewDay-message" className="text-sm text-danger">
              {errors.hebrewDay[0]}
            </p>
          )}
        </fieldset>
      )}
    </>
  );
}
