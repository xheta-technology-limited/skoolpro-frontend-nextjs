import { requiredString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const createResourceSchema = z
  .object({
    file: z.instanceof(File, { message: "A file is required" }).optional(),
    url: z.url("Enter a valid URL").max(2048, "URL is too long").optional(),
    title: requiredString.max(255, "Title must be 255 characters or fewer"),
    subject_level_assignment_id: requiredString,
    class_section_id: z.string().optional(),
    curriculum_topic_id: z.string().optional(),
    description: z
      .string()
      .max(5000, "Description must be 5000 characters or fewer")
      .optional(),
    publish: z
      .union([z.literal(0), z.literal(1), z.literal("0"), z.literal("1")])
      .transform((value): 0 | 1 => (Number(value) === 1 ? 1 : 0))
      .default(0),
  })
  .refine((data) => Boolean(data.file) !== Boolean(data.url), {
    message: "Provide either a file or a URL, not both",
    path: ["file"],
  });

export type CreateResourceFormData = z.infer<typeof createResourceSchema>;
