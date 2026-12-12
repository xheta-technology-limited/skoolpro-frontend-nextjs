import { requiredString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const cloneCurriculumSchema = z.object({
  name: requiredString.max(255, "Keep the name within 255 characters"),
  code: z
    .string()
    .trim()
    .max(50, "Keep the code within 50 characters")
    .nullable()
    .optional(),
});

export type CloneCurriculumFormData = z.infer<typeof cloneCurriculumSchema>;
