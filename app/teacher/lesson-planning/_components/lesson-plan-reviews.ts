import { format, isValid } from "date-fns";

import type {
  LessonPlanDetail,
  LessonPlanReview,
} from "@/features/lesson-plans/types/api/lesson-plan";

const ACTION_LABELS: Record<string, string> = {
  submitted: "Submitted",
  approved: "Approved",
  returned: "Returned",
  withdrawn: "Withdrawn",
};

const STAGE_LABELS: Record<string, string> = {
  hod: "HOD",
  principal: "Principal",
};

function humanize(value: string) {
  const spaced = value.replace(/_/g, " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function actionLabel(action: string) {
  return ACTION_LABELS[action] ?? humanize(action);
}

export function stageName(stage: string) {
  return STAGE_LABELS[stage] ?? humanize(stage);
}

export function stageLabel(stage: string) {
  return `${stageName(stage)} stage`;
}

export function formatReviewDate(value: string) {
  const date = new Date(value);
  return isValid(date) ? format(date, "d MMM, HH:mm") : value;
}

export function reviewTime(review: LessonPlanReview) {
  const time = new Date(review.created_at).getTime();
  return Number.isNaN(time) ? 0 : time;
}

/**
 * The reviewer's name isn't returned by the API, so it is resolved only when
 * the actor is the current user or the plan's teacher; others fall back to the
 * generic label until the backend includes actor names.
 */
export function actorLabel(
  review: LessonPlanReview,
  currentUserId: string | undefined,
  plan: LessonPlanDetail
) {
  if (review.actor_user_id && review.actor_user_id === currentUserId) {
    return "you";
  }
  if (review.actor_user_id && review.actor_user_id === plan.teacher.id) {
    return plan.teacher.name;
  }
  return "Reviewer";
}

export function reviewTrailing(
  review: LessonPlanReview,
  currentUserId: string | undefined,
  plan: LessonPlanDetail
) {
  const actor = actorLabel(review, currentUserId, plan);
  if (review.action === "submitted") return ` by ${actor}`;

  const segments: string[] = [];
  if (review.stage) segments.push(stageLabel(review.stage));
  segments.push(actor);
  return ` · ${segments.join(" · ")}`;
}

/** The newest return review, which supplies the returned-plan note. */
export function latestReturnedReview(reviews: LessonPlanReview[] | undefined) {
  return (reviews ?? [])
    .filter((review) => review.action === "returned")
    .sort((a, b) => reviewTime(b) - reviewTime(a))[0];
}
