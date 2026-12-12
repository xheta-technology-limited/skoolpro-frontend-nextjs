import { requiredTrimmedString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const createObjectiveSchema = z.object({
  statement: requiredTrimmedString.max(
    200,
    "Keep the statement within 200 characters"
  ),
  // Optional selects: "" is allowed and mapped to null on submit.
  type: z.string().optional(),
  bloom_level: z.string().optional(),
  standard_code: z
    .string()
    .trim()
    .max(100, "Keep the standard code within 100 characters")
    .optional(),
});

export type CreateObjectiveFormData = z.infer<typeof createObjectiveSchema>;
