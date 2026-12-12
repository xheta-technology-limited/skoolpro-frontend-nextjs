import { requiredString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

import { CURRICULUM_FRAMEWORKS } from "../constants";

export const createCurriculumSchema = z.object({
  name: requiredString.max(255, "Keep the name within 255 characters"),
  code: z
    .string()
    .trim()
    .max(50, "Keep the code within 50 characters")
    .nullable()
    .optional(),
  framework: z.enum(CURRICULUM_FRAMEWORKS, "Select a framework"),
  exam_bodies: z.array(z.string()),
  description: z
    .string()
    .trim()
    .max(5000, "Keep the description within 5000 characters")
    .nullable()
    .optional(),
});

export type CreateCurriculumFormData = z.infer<typeof createCurriculumSchema>;
