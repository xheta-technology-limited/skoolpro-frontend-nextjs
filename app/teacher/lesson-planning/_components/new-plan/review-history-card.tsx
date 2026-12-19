"use client";

import { useMemo } from "react";

import type { LessonPlanDetail } from "@/features/lesson-plans/types/api/lesson-plan";
import { useUserStore } from "@/features/user/user.store";

import {
  actionLabel,
  formatReviewDate,
  reviewTime,
  reviewTrailing,
} from "../lesson-plan-reviews";
import SideCard from "./side-card";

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
