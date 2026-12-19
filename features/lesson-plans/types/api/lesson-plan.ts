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

/** One objective on a plan: taken from the syllabus, or the teacher's wording. */
export type LessonPlanObjective = {
  id: string;
  learning_objective_id: string | null;
  custom_statement: string | null;
  /** The text to show, whichever kind of objective it is. */
  statement: string;
  bloom_level: string | null;
  sequence: number;
};

/** One activity row on a plan. */
export type LessonPlanActivity = {
  title: string;
  description: string | null;
  duration_minutes: number | null;
};

/** One learning resource linked to a plan, in the order families see it. */
export type LessonPlanResource = {
  id: string;
  title: string;
  description: string | null;
  kind: string;
  kind_label: string;
  status: string;
  status_label: string;
  subject_level_assignment_id?: string;
  class_section_id?: string | null;
  curriculum_topic_id?: string | null;
  topic: { id: string; title: string } | null;
  size_bytes: number | null;
  url: string | null;
  sequence: number;
};

/** One entry in a plan's review history, oldest first. */
export type LessonPlanReview = {
  id: string;
  /** Stage that acted (`hod`, `principal`); null for the author's submission. */
  stage: string | null;
  /** `submitted`, `approved`, `returned` or `withdrawn`. */
  action: string;
  actor_user_id: string;
  comment: string | null;
  created_at: string;
};

/** The full plan the detail and write endpoints return. */
export type LessonPlanDetail = LessonPlanListItem & {
  objectives: LessonPlanObjective[];
  teaching_methods: string[];
  teaching_resources: string | null;
  introduction: string | null;
  activities: LessonPlanActivity[];
  assessment: string | null;
  homework: string | null;
  reflection: string | null;
  resources: LessonPlanResource[];
  reviews: LessonPlanReview[];
  ai_generated: boolean;
  created_by: string;
  submitted_at: string | null;
  published_at: string | null;
};

/** One activity in a create request. */
export type LessonPlanActivityInput = {
  title: string;
  description?: string | null;
  duration_minutes?: number | null;
};

/** One objective in a create request: a syllabus id, or a custom statement. */
export type LessonPlanObjectiveInput =
  | { learning_objective_id: string }
  | { custom_statement: string };

/** Body for `POST /lesson-plans`, sent as snake_case like the backend. */
export type CreateLessonPlanPayload = {
  teaching_allocation_id: string;
  academic_term_id: string;
  curriculum_topic_id: string;
  title: string;
  duration_minutes: number;
  scheme_entry_id?: string | null;
  planned_date?: string | null;
  week_number?: number | null;
  teaching_methods?: string[] | null;
  teaching_resources?: string | null;
  introduction?: string | null;
  activities?: LessonPlanActivityInput[] | null;
  assessment?: string | null;
  homework?: string | null;
  objectives?: LessonPlanObjectiveInput[] | null;
};

/**
 * Body for `PATCH /lesson-plans/{plan}`. `lock_version` guards edits; the
 * placement fields are sent only when a draft changes them, since submitted
 * and returned plans keep their class, subject and term.
 */
export type UpdateLessonPlanPayload = Omit<
  CreateLessonPlanPayload,
  "teaching_allocation_id" | "academic_term_id"
> & {
  teaching_allocation_id?: string;
  academic_term_id?: string;
  lock_version: number;
};

/**
 * Body for `POST /lesson-plans/generate`. The AI writes the title and
 * objectives, so those are intentionally not sent.
 */
export type GenerateLessonPlanPayload = {
  teaching_allocation_id: string;
  academic_term_id: string;
  curriculum_topic_id: string;
  duration_minutes: number;
  scheme_entry_id?: string | null;
  teaching_methods?: string[] | null;
  prompt?: string | null;
  planned_date?: string | null;
  week_number?: number | null;
};
