import { z } from "zod";
import { requiredString } from "@/lib/utils/zod-schemas";

/** "Whole stage" is a sentinel; the API receives `education_level_id: null`. */
export const WHOLE_STAGE = "whole-stage";

export const addScopeSchema = z.object({
  education_stage_id: requiredString,
  /** Empty until a level is picked; `WHOLE_STAGE` means the whole stage. */
  education_level_id: z.string(),
  is_primary: z.boolean(),
});

export type AddScopeFormData = z.infer<typeof addScopeSchema>;
