import { z } from "zod";
import { createAllocationSchema } from "./create-allocation-schema";

export const updateAllocationSchema = z.object({
  ...createAllocationSchema.partial().shape,
});

export type UpdateAllocationFormData = z.infer<typeof updateAllocationSchema>;
