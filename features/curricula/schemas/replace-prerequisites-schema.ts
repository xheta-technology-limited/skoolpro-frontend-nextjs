import { z } from "zod";

export const replacePrerequisitesSchema = z.object({
  topic_ids: z.array(z.string()),
});

export type ReplacePrerequisitesFormData = z.infer<
  typeof replacePrerequisitesSchema
>;
