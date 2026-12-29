import { z } from "zod";
import { emailField, optionalPhone, optionalText, requiredText } from "./fields";

const newPassword = z.string().min(8, "סיסמה של 8 תווים לפחות").max(200);

export const registerSchema = z.object({
  name: requiredText("שם"),
  email: emailField,
  password: newPassword,
  acceptTerms: z.literal("on", "כדי לפתוח חשבון צריך לאשר את תנאי השימוש"),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "נא למלא סיסמה"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "נא למלא את הסיסמה הנוכחית"),
    newPassword,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "הסיסמאות לא זהות" })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ["newPassword"], message: "הסיסמה החדשה זהה לנוכחית" });

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1).max(200),
    newPassword,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "הסיסמאות לא זהות" });

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "נא למלא את הסיסמה כדי לאשר את המחיקה"),
});

export const profileSchema = z.object({
  name: requiredText("שם"),
  phone: optionalPhone,
  city: optionalText(80),
  about: optionalText(1000),
  emailSignature: optionalText(500),
});

export type RegisterInput = Omit<z.infer<typeof registerSchema>, "acceptTerms">;
export type ProfileInput = z.infer<typeof profileSchema>;
