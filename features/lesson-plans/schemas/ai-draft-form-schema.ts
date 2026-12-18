import { z } from "zod";

import { requiredString } from "@/lib/utils/zod-schemas";

/** Whole-number string between 5 and 600 minutes. */
const durationMinutes = z.string().refine((value) => {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return false;
  const count = Number(trimmed);
  return count >= 5 && count <= 600;
}, "Enter 5 to 600 minutes");

/** The AI draft stub form: the visible pickers plus the teacher's guidance. */
export const aiDraftFormSchema = z.object({
  teaching_allocation_id: requiredString,
  academic_term_id: requiredString,
  curriculum_topic_id: requiredString,
  scheme_entry_id: z.string(),
  duration_minutes: durationMinutes,
  planned_date: z.string(),
  teaching_methods: z.array(z.string()).max(20, "Pick 20 methods at most"),
  guidance: z.string().max(1000, "Keep the guidance under 1000 characters"),
});

export type AiDraftFormData = z.infer<typeof aiDraftFormSchema>;

export const emptyAiDraftForm: AiDraftFormData = {
  teaching_allocation_id: "",
  academic_term_id: "",
  curriculum_topic_id: "",
  scheme_entry_id: "",
  duration_minutes: "40",
  planned_date: "",
  teaching_methods: [],
  guidance: "",
};
