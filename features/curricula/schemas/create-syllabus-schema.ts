import { requiredString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const createSyllabusSchema = z.object({
  subject_id: requiredString,
  education_level_id: requiredString,
  // Optional per the API: without it the display title falls back to
  // "Subject — Level".
  title: z
    .string()
    .trim()
    .max(255, "Keep the title within 255 characters")
    .nullable()
    .optional(),
});

export type CreateSyllabusFormData = z.infer<typeof createSyllabusSchema>;
