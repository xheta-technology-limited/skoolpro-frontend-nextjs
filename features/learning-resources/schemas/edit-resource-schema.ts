import { requiredString } from "@/lib/utils/zod-schemas";
import { z } from "zod";

export const editResourceSchema = z.object({
  url: z
    .url("Enter a valid URL")
    .max(2048, "URL is too long")
    .nullable()
    .optional(),
  title: requiredString
    .max(255, "Title must be 255 characters or fewer")
    .nullable()
    .optional(),
  class_section_id: z.string().nullable().optional(),
  curriculum_topic_id: z.string().nullable().optional(),
  description: z
    .string()
    .max(5000, "Description must be 5000 characters or fewer")
    .nullable()
    .optional(),
});

export type EditResourceFormData = z.infer<typeof editResourceSchema>;
