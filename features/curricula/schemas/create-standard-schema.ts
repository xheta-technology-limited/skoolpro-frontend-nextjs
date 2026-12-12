import { requiredTrimmedString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const createStandardSchema = z.object({
  code: requiredTrimmedString.max(100, "Keep the code within 100 characters"),
  description: requiredTrimmedString.max(
    5000,
    "Keep the description within 5000 characters"
  ),
  // "Top level" arrives as ""; mapped to null on submit.
  parent_id: z.string().nullable().optional(),
});

export type CreateStandardFormData = z.infer<typeof createStandardSchema>;
