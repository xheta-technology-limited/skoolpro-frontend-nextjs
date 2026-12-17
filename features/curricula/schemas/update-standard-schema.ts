import { requiredTrimmedString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

/**
 * PATCH accepts a partial body, but the edit form always sends the two fields
 * it edits. The parent can't change, so `parent_id` isn't part of this schema.
 */
export const updateStandardSchema = z.object({
  code: requiredTrimmedString.max(100, "Keep the code within 100 characters"),
  description: requiredTrimmedString.max(
    5000,
    "Keep the description within 5000 characters"
  ),
});

export type UpdateStandardFormData = z.infer<typeof updateStandardSchema>;
