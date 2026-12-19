import type {
  CreateLessonPlanPayload,
  GenerateLessonPlanPayload,
  LessonPlanDetail,
  UpdateLessonPlanPayload,
} from "@/features/lesson-plans/types/api/lesson-plan";
import type { AiDraftFormData } from "@/features/lesson-plans/schemas/ai-draft-form-schema";
import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";

/** A blank line becomes `null` so the API stores "not filled in". */
const optionalText = (value: string) => {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

/** The form's strings map to the create payload's numbers, ids and nulls. */
export function toCreateLessonPlanPayload(
  values: LessonPlanFormData
): CreateLessonPlanPayload {
  const hasSchemeEntry = values.scheme_entry_id !== "";
  const weekNumber = values.week_number.trim();

  return {
    teaching_allocation_id: values.teaching_allocation_id,
    academic_term_id: values.academic_term_id,
    curriculum_topic_id: values.curriculum_topic_id,
    title: values.title.trim(),
    duration_minutes: Number(values.duration_minutes),
    scheme_entry_id: hasSchemeEntry ? values.scheme_entry_id : null,
    planned_date: values.planned_date ? values.planned_date.slice(0, 10) : null,
    // A scheme entry carries its own week, and the API reads the week from it.
    ...(hasSchemeEntry || weekNumber === ""
      ? {}
      : { week_number: Number(weekNumber) }),
    teaching_methods: values.teaching_methods.length
      ? values.teaching_methods
      : null,
    teaching_resources: optionalText(values.teaching_resources),
    introduction: optionalText(values.introduction),
    activities: values.activities.length
      ? values.activities.map((activity) => ({
          title: activity.title.trim(),
          description: optionalText(activity.description),
          duration_minutes:
            activity.duration_minutes.trim() === ""
              ? null
              : Number(activity.duration_minutes),
        }))
      : null,
    assessment: optionalText(values.assessment),
    homework: optionalText(values.homework),
    objectives: values.objectives.length
      ? values.objectives.map((objective) =>
          objective.learning_objective_id
            ? { learning_objective_id: objective.learning_objective_id }
            : { custom_statement: objective.custom_statement.trim() }
        )
      : null,
  };
}

/**
 * The edit endpoint accepts placement changes only while the plan is a draft.
 * Send those fields just when they changed, and every editable field plus the
 * lock version read last.
 */
export function toUpdateLessonPlanPayload(
  values: LessonPlanFormData,
  lockVersion: number,
  plan: Pick<
    LessonPlanDetail,
    "status" | "teaching_allocation_id" | "academic_term_id"
  >
): UpdateLessonPlanPayload {
  const payload = toCreateLessonPlanPayload(values);
  const placement: Partial<
    Pick<LessonPlanDetail, "teaching_allocation_id" | "academic_term_id">
  > = {};

  if (plan.status === "draft") {
    if (values.teaching_allocation_id !== plan.teaching_allocation_id) {
      placement.teaching_allocation_id = values.teaching_allocation_id;
    }
    if (values.academic_term_id !== plan.academic_term_id) {
      placement.academic_term_id = values.academic_term_id;
    }
  }

  return {
    curriculum_topic_id: payload.curriculum_topic_id,
    scheme_entry_id: payload.scheme_entry_id,
    title: payload.title,
    duration_minutes: payload.duration_minutes,
    planned_date: payload.planned_date,
    week_number: payload.week_number,
    teaching_methods: payload.teaching_methods,
    teaching_resources: payload.teaching_resources,
    introduction: payload.introduction,
    activities: payload.activities,
    assessment: payload.assessment,
    homework: payload.homework,
    objectives: payload.objectives,
    ...placement,
    lock_version: lockVersion,
  };
}

/**
 * Map the Draft with AI form to `POST /lesson-plans/generate`: the title and
 * objectives are intentionally omitted because the AI writes them.
 */
export function toGenerateLessonPlanPayload(
  values: AiDraftFormData
): GenerateLessonPlanPayload {
  const hasSchemeEntry = values.scheme_entry_id !== "";

  return {
    teaching_allocation_id: values.teaching_allocation_id,
    academic_term_id: values.academic_term_id,
    curriculum_topic_id: values.curriculum_topic_id,
    duration_minutes: Number(values.duration_minutes),
    scheme_entry_id: hasSchemeEntry ? values.scheme_entry_id : null,
    teaching_methods: values.teaching_methods.length
      ? values.teaching_methods
      : null,
    prompt: optionalText(values.guidance),
    planned_date: values.planned_date ? values.planned_date.slice(0, 10) : null,
  };
}

/** Fill the editor with a plan fetched from `GET /lesson-plans/{id}`. */
export function lessonPlanDetailToFormValues(
  plan: LessonPlanDetail
): LessonPlanFormData {
  return {
    teaching_allocation_id: plan.teaching_allocation_id,
    academic_term_id: plan.academic_term_id,
    curriculum_topic_id: plan.curriculum_topic_id,
    scheme_entry_id: plan.scheme_entry_id ?? "",
    week_number: plan.week_number === null ? "" : String(plan.week_number),
    planned_date: plan.planned_date ? plan.planned_date.slice(0, 10) : "",
    title: plan.title,
    duration_minutes: String(plan.duration_minutes),
    objectives: [...plan.objectives]
      .sort((a, b) => a.sequence - b.sequence)
      .map((objective) =>
        objective.learning_objective_id
          ? {
              learning_objective_id: objective.learning_objective_id,
              custom_statement: "",
              statement: objective.statement,
            }
          : {
              learning_objective_id: "",
              custom_statement:
                objective.custom_statement ?? objective.statement,
              statement: objective.statement,
            }
      ),
    teaching_methods: plan.teaching_methods ?? [],
    teaching_resources: plan.teaching_resources ?? "",
    introduction: plan.introduction ?? "",
    activities: plan.activities.map((activity) => ({
      title: activity.title,
      description: activity.description ?? "",
      duration_minutes:
        activity.duration_minutes === null
          ? ""
          : String(activity.duration_minutes),
    })),
    assessment: plan.assessment ?? "",
    homework: plan.homework ?? "",
  };
}
