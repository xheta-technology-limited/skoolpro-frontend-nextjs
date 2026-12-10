import { requiredString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const createAllocationSchema = z.object({
  staff_id: requiredString,
  subject_level_assignment_id: requiredString,
  class_section_id: requiredString,
  academic_year_id: requiredString,
  role: z.enum(["lead", "assistant"]),
});

export type CreateAllocationFormData = z.infer<typeof createAllocationSchema>;
