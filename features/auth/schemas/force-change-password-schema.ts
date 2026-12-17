import * as z from "zod";
import { requiredString } from "@/lib/utils/zod-schemas";

export const forceChangePasswordSchema = z
  .object({
    password_change_token: requiredString,
    password: z
      .string()
      .min(8, "Must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain an uppercase letter")
      .regex(/[a-z]/, "Must contain a lowercase letter")
      .regex(/[0-9]/, "Must contain a number")
      .regex(
        /[!@#$%^&*(),.?":{}|<>_\-\\[\]/`~+=;']/,
        "Must contain a special character"
      ),
    password_confirmation: requiredString,
  })
  .refine((data) => data.password === data.password_confirmation, {
    error: "Passwords do not match",
    path: ["password_confirmation"],
  });

export type ForceChangePasswordFormData = z.infer<
  typeof forceChangePasswordSchema
>;
