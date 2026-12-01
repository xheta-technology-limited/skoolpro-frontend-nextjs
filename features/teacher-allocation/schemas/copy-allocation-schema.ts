import { requiredString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const copyAllocationSchema = z.object({
  from_academic_year_id: requiredString,
  to_academic_year_id: requiredString,
});

export type CopyAllocationFormData = z.infer<typeof copyAllocationSchema>;
