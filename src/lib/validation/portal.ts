import { z } from "zod";
import { CODE_LENGTH } from "@/lib/portal";
import { resolveBirth } from "./birth";
import { candidateFields } from "./candidate";

// The details a candidate may fill in about themselves; name, side and status stay with the matchmaker
export const portalProfileSchema = candidateFields.pick({
  birthKind: true,
  birthDate: true,
  hebrewDay: true,
  hebrewMonth: true,
  hebrewYear: true,
  age: true,
  city: true,
  address: true,
  community: true,
  occupation: true,
  profession: true,
  heightCm: true,
  phone: true,
  parentsInfo: true,
  about: true,
  lookingFor: true,
}).transform(resolveBirth);

export const portalCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{${CODE_LENGTH}}$`), `הקוד הוא ${CODE_LENGTH} ספרות`),
});

export type PortalProfileInput = z.infer<typeof portalProfileSchema>;
