import type { LessonPlanStatus } from "@/features/lesson-plans/types/api/lesson-plan";

/** Status colour; the design shows plain coloured labels, not pills. */
export const STATUS_CLASSES: Record<LessonPlanStatus, string> = {
  draft: "text-warning-300",
  submitted: "text-primary",
  awaiting_principal: "text-primary",
  published: "text-success-300",
  returned: "text-error-300",
};

/**
 * Row action per status: a returned plan is fixed, a draft is edited, and
 * anything already in review or published only opens.
 */
export const ROW_ACTIONS: Record<
  LessonPlanStatus,
  { label: string; canEdit: boolean }
> = {
  draft: { label: "Edit", canEdit: true },
  returned: { label: "Fix", canEdit: true },
  submitted: { label: "View", canEdit: false },
  awaiting_principal: { label: "View", canEdit: false },
  published: { label: "View", canEdit: false },
};

/** Filter options, labelled the way the API labels the rows. */
export const STATUS_FILTERS: { value: LessonPlanStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "submitted", label: "Awaiting HOD review" },
  { value: "awaiting_principal", label: "Awaiting principal approval" },
  { value: "published", label: "Published" },
  { value: "returned", label: "Returned for changes" },
];
