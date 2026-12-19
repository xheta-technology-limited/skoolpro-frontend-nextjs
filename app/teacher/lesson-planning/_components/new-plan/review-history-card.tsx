"use client";

import { useMemo } from "react";
import { format, isValid } from "date-fns";

import type {
  LessonPlanDetail,
  LessonPlanReview,
} from "@/features/lesson-plans/types/api/lesson-plan";
import { useUserStore } from "@/features/user/user.store";

import SideCard from "./side-card";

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

function actionLabel(action: string) {
  return ACTION_LABELS[action] ?? humanize(action);
}

function stageLabel(stage: string) {
  return `${STAGE_LABELS[stage] ?? humanize(stage)} stage`;
}

function formatReviewDate(value: string) {
  const date = new Date(value);
  return isValid(date) ? format(date, "d MMM, HH:mm") : value;
}

function reviewTime(review: LessonPlanReview) {
  const time = new Date(review.created_at).getTime();
  return Number.isNaN(time) ? 0 : time;
}

/**
 * The reviewer's name isn't returned by the API, so it is resolved only when
 * the actor is the current user or the plan's teacher; others fall back to the
 * generic label until the backend includes actor names.
 */
function actorLabel(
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

function reviewTrailing(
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

/** A plan's review history, oldest first. */
export default function ReviewHistoryCard({ plan }: { plan: LessonPlanDetail }) {
  const currentUserId = useUserStore((state) => state.data.id);
  const reviews = useMemo(
    () =>
      [...(plan.reviews ?? [])].sort(
        (a, b) => reviewTime(a) - reviewTime(b)
      ),
    [plan.reviews]
  );

  return (
    <SideCard title="Review history">
      {reviews.length === 0 ? (
        <p className="text-[12px] leading-[1.3] text-neutrals-700">
          No review history yet.
        </p>
      ) : (
        <ol className="flex flex-col gap-4">
          {reviews.map((review) => {
            const comment = review.comment?.trim();
            return (
              <li
                key={review.id}
                className="flex flex-col text-[14px] leading-[1.3] text-neutrals-900"
              >
                <p className="break-words">
                  <span className="font-semibold">
                    {actionLabel(review.action)}
                  </span>
                  <span>{reviewTrailing(review, currentUserId, plan)}</span>
                </p>
                <p className="text-neutrals-400">
                  {formatReviewDate(review.created_at)}
                </p>
                {comment && (
                  <p className="whitespace-pre-line break-words">{comment}</p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </SideCard>
  );
}
