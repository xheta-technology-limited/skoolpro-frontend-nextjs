import { z } from "zod";

export const importFileSchema = z.object({
  file: z.instanceof(File, { message: "A file is required" }),
});

export type ImportFileFormData = z.infer<typeof importFileSchema>;
