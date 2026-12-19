/** Subject and class summaries embedded in a teaching allocation. */
export type MyTeachingRef = { id: string; name: string };

/** The scheme of work pinned to an allocation, when one is active. */
export type MyTeachingScheme = {
  id: string;
  title: string;
  status: string;
};

/**
 * One of the caller's teaching allocations. The endpoint also returns
 * `progress`, `behind` and per-status `lesson_plans` counts, which the lesson
 * plan pickers don't need yet.
 */
export type MyTeachingAllocation = {
  id: string;
  role: string;
  subject_level_assignment_id: string;
  subject: MyTeachingRef;
  class_section: MyTeachingRef;
  scheme: MyTeachingScheme | null;
  /** The syllabus version to plan lessons from. */
  syllabus_version_id: string;
  state: string;
};

/** The teacher's home-screen payload for one academic year and term. */
export type MyTeaching = {
  academic_year: MyTeachingRef;
  academic_term: MyTeachingRef | null;
  allocations: MyTeachingAllocation[];
};
