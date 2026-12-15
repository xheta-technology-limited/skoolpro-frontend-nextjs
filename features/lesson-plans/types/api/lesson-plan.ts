import type { PaginationMeta } from "@/types/api";

/** Review stages a plan moves through, as the API reports them. */
export type LessonPlanStatus =
  | "draft"
  | "submitted"
  | "awaiting_principal"
  | "published"
  | "returned";

/** Teacher, subject and class summaries embedded in a plan. */
export type LessonPlanStaffRef = { id: string; name: string };
export type LessonPlanSubjectRef = { id: string; name: string };
export type LessonPlanClassSectionRef = { id: string; name: string };

/** The syllabus topic a plan is written against. */
export type LessonPlanTopicRef = {
  id: string;
  title: string;
  is_subtopic: boolean;
  parent_title: string | null;
};

/**
 * One row of the lesson-plans list. List rows leave out `reviews` and
 * `resources`; the detail endpoint returns the full plan.
 */
export type LessonPlanListItem = {
  id: string;
  status: LessonPlanStatus;
  status_label: string;
  title: string;
  teaching_allocation_id: string;
  teacher: LessonPlanStaffRef;
  subject: LessonPlanSubjectRef;
  class_section: LessonPlanClassSectionRef;
  academic_term_id: string;
  curriculum_topic_id: string;
  topic: LessonPlanTopicRef | null;
  syllabus_version_id: string;
  scheme_entry_id: string | null;
  week_number: number | null;
  planned_date: string | null;
  duration_minutes: number;
  lock_version: number;
  created_at: string;
  updated_at: string;
};

/** Paginated list envelope; the call stays raw so `meta.total` survives. */
export type LessonPlanListResponse = {
  data: LessonPlanListItem[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: PaginationMeta;
};
