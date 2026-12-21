import { z } from "zod";

import { requiredString } from "@/lib/utils/zod-schemas";

/** A whole-number string within a range; the inputs register strings. */
const countInRange = (min: number, max: number, message: string) =>
  z.string().refine((value) => {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return false;
    const count = Number(trimmed);
    return count >= min && count <= max;
  }, message);

/** Same as `countInRange`, but an empty string means "not set". */
const optionalCountInRange = (min: number, max: number, message: string) =>
  z.string().refine((value) => {
    const trimmed = value.trim();
    if (trimmed === "") return true;
    if (!/^\d+$/.test(trimmed)) return false;
    const count = Number(trimmed);
    return count >= min && count <= max;
  }, message);

/** One picked objective: either a syllabus id or the teacher's own statement. */
const objectiveRow = z
  .object({
    learning_objective_id: z.string(),
    custom_statement: z.string(),
    /** Display text, kept alongside so the list can render without the tree. */
    statement: z.string(),
  })
  .refine(
    (row) =>
      row.learning_objective_id
        ? row.custom_statement.trim() === ""
        : row.custom_statement.trim() !== "",
    { message: "Pick a syllabus objective or write your own", path: ["custom_statement"] }
  );

/** One activity row. */
const activityRow = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give the activity a title")
    .max(255, "Keep the title under 255 characters"),
  description: z
    .string()
    .max(5000, "Keep the description under 5000 characters"),
  duration_minutes: optionalCountInRange(
    1,
    600,
    "Enter 1 to 600 minutes, or leave it empty"
  ),
});

/**
 * The new-lesson-plan form. Numbers and ids register as strings because the
 * design-system fields are plain inputs and selects; the payload maps them back
 * to the types the API expects.
 */
export const lessonPlanFormSchema = z.object({
  teaching_allocation_id: requiredString,
  academic_term_id: requiredString,
  curriculum_topic_id: requiredString,
  /** Empty when no scheme entry is linked. */
  scheme_entry_id: z.string(),
  week_number: optionalCountInRange(1, 52, "Enter a week from 1 to 52"),
  /** `YYYY-MM-DD` once the date picker hands one over, otherwise empty. */
  planned_date: z.string(),
  title: z
    .string()
    .trim()
    .min(1, "This field is required")
    .max(255, "Keep the title under 255 characters"),
  duration_minutes: countInRange(5, 600, "Enter 5 to 600 minutes"),
  objectives: z.array(objectiveRow).max(30, "Keep it to 30 objectives"),
  teaching_methods: z
    .array(z.string().max(50, "Keep each method under 50 characters"))
    .max(20, "Pick 20 methods at most"),
  teaching_resources: z
    .string()
    .max(5000, "Keep the resources under 5000 characters"),
  introduction: z.string().max(10000, "Keep the introduction under 10000 characters"),
  activities: z.array(activityRow).max(30, "Keep it to 30 activities"),
  assessment: z.string().max(10000, "Keep the assessment under 10000 characters"),
  homework: z.string().max(10000, "Keep the homework under 10000 characters"),
});

export type LessonPlanFormData = z.infer<typeof lessonPlanFormSchema>;

/** The blank form: current term is filled in once the teaching context loads. */
export const emptyLessonPlanForm: LessonPlanFormData = {
  teaching_allocation_id: "",
  academic_term_id: "",
  curriculum_topic_id: "",
  scheme_entry_id: "",
  week_number: "",
  planned_date: "",
  title: "",
  duration_minutes: "40",
  objectives: [],
  teaching_methods: [],
  teaching_resources: "",
  introduction: "",
  activities: [],
  assessment: "",
  homework: "",
};
