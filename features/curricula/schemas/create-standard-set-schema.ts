import { requiredString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

import { CURRICULUM_FRAMEWORKS } from "../constants";

export const createStandardSetSchema = z.object({
  name: requiredString.max(255, "Keep the name within 255 characters"),
  code: requiredString
    .max(60, "Keep the code within 60 characters")
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "Use letters, numbers, hyphens and underscores only"
    ),
  framework: z.enum(CURRICULUM_FRAMEWORKS, "Select a framework"),
  // Optional per the API: a set without a subject just won't match syllabus
  // imports until it's mapped.
  subject_id: z.string().nullable().optional(),
});

export type CreateStandardSetFormData = z.infer<
  typeof createStandardSetSchema
>;
