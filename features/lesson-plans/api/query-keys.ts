import type { ListLessonPlansParams } from "./list-lesson-plans";

/** Query-key factory for lesson plans. */
export const lessonPlanKeys = {
  all: ["lesson-plans"] as const,
  /** Key for a filtered list; includes every request param. */
  list: (params: ListLessonPlansParams) =>
    ["lesson-plans", "list", params] as const,
  detail: (planId: string) => ["lesson-plans", "detail", planId] as const,
  /** Key for the method list and the `ai_generation_enabled` flag. */
  teachingMethods: ["lesson-plans", "teaching-methods"] as const,
};
