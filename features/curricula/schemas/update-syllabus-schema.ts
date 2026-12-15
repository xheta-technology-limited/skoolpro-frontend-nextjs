import { z } from "zod";

/**
 * `title` is required in the payload and may be null; an empty input maps to
 * null on submit, which restores the default "<subject> (<level>)" title.
 */
export const updateSyllabusSchema = z.object({
  title: z
    .string()
    .trim()
    .max(255, "Keep the title within 255 characters"),
});

export type UpdateSyllabusFormData = z.infer<typeof updateSyllabusSchema>;
