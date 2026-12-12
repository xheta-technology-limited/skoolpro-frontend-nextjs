import { requiredTrimmedString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const createTopicSchema = z.object({
  title: requiredTrimmedString.max(255, "Keep the title within 255 characters"),
  // Optional per the API: a missing code is assigned by the backend.
  code: z
    .string()
    .trim()
    .max(50, "Keep the code within 50 characters")
    .optional(),
  suggested_term_index: z.string().optional(),
  suggested_periods: z
    .string()
    .regex(/^\d*$/, "Use whole numbers only")
    .optional(),
  description: z
    .string()
    .trim()
    .max(200, "Keep it within 200 characters")
    .optional(),
  // Set by the caller when adding a subtopic; not shown in the form.
  parent_id: z.string().nullable().optional(),
});

export type CreateTopicFormData = z.infer<typeof createTopicSchema>;
