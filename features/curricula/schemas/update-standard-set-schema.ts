import { z } from "zod";

import { createStandardSetSchema } from "./create-standard-set-schema";

/**
 * PATCH is partial, so every create field is optional. `source_version` and
 * `is_active` are update-only: shipped sets accept `is_active` alone.
 */
export const updateStandardSetSchema = z.object({
  ...createStandardSetSchema.partial().shape,
  source_version: z
    .string()
    .trim()
    .max(255, "Keep the version within 255 characters")
    .nullable()
    .optional(),
  is_active: z.boolean().optional(),
});

export type UpdateStandardSetFormData = z.infer<typeof updateStandardSetSchema>;
