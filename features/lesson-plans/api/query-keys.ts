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
  /** Key for one syllabus version's tree, read by the topic and objective pickers. */
  syllabusTree: (versionId: string) =>
    ["lesson-plans", "syllabus-tree", versionId] as const,
  /** Key for one scheme of work, read by the scheme-entry picker. */
  scheme: (schemeId: string) => ["lesson-plans", "scheme", schemeId] as const,
  /** Key for the current academic year's terms, read by the term picker. */
  currentTerms: ["lesson-plans", "current-terms"] as const,
  /** Key for the caller's AI draft usage and provider state. */
  aiUsage: ["lesson-plans", "ai-usage"] as const,
  /** Prefix for every filtered list. */
  lists: ["lesson-plans", "list"] as const,
};
