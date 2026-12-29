import { z } from "zod";
import { BirthKind } from "@/generated/prisma/enums";
import { birthDateFromAge, MAX_AGE, MIN_AGE } from "@/lib/birth";
import { fromHebrewDate } from "@/lib/hebrew-date";
import { optionalDate, optionalInt, optionalText } from "./fields";

// Form fields for the three ways to give a birth; only those of the chosen kind are used
export const birthFields = {
  birthKind: z.enum(BirthKind).default(BirthKind.DATE),
  birthDate: optionalDate,
  hebrewDay: optionalInt(1, 30),
  hebrewMonth: optionalText(20),
  hebrewYear: optionalInt(5600, 5999),
  age: optionalInt(MIN_AGE, MAX_AGE),
};

type BirthInput = z.infer<z.ZodObject<typeof birthFields>>;

const PARTIAL_DATE = "יש לבחור יום, חודש ושנה";
const NO_SUCH_DATE = "אין תאריך כזה בשנה הזו. בשנה מעוברת בוחרים אדר א׳ או אדר ב׳";

// Schema step that turns the birth fields of any form into the one stored date
export function resolveBirth<T extends BirthInput>(input: T, ctx: z.RefinementCtx) {
  const { hebrewDay: day, hebrewMonth: month, hebrewYear: year, age, birthDate, ...rest } = input;
  const result = (date: Date | undefined) => ({ ...rest, birthDate: date });

  if (input.birthKind === BirthKind.AGE) return result(age === undefined ? undefined : birthDateFromAge(age));
  if (input.birthKind === BirthKind.DATE) return result(birthDate);
  if (!day && !month && !year) return result(undefined);
  const date = day && month && year ? fromHebrewDate({ day, month, year }) : null;
  if (date) return result(date);
  ctx.addIssue({ code: "custom", path: ["hebrewDay"], message: day && month && year ? NO_SUCH_DATE : PARTIAL_DATE });
  return z.NEVER;
}
