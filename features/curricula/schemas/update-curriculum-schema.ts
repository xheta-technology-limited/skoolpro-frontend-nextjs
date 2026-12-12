import { z } from "zod";

import { createCurriculumSchema } from "./create-curriculum-schema";

/** PATCH is partial: every create field is optional, but still validated when sent. */
export const updateCurriculumSchema = z.object({
  ...createCurriculumSchema.partial().shape,
});

export type UpdateCurriculumFormData = z.infer<typeof updateCurriculumSchema>;
