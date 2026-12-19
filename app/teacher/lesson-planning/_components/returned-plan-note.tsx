"use client";

import { Danger } from "iconsax-reactjs";

import type { LessonPlanDetail } from "@/features/lesson-plans/types/api/lesson-plan";
import { useUserStore } from "@/features/user/user.store";

import {
  actorLabel,
  formatReviewDate,
  latestReturnedReview,
  stageName,
} from "./lesson-plan-reviews";

/**
 * The reviewer's return note shown above a returned plan: who sent it back,
 * when, and the comment to act on.
 */
export default function ReturnedPlanNote({
  plan,
}: {
  plan: LessonPlanDetail;
}) {
  const currentUserId = useUserStore((state) => state.data.id);
  const review = latestReturnedReview(plan.reviews);
  const comment = review?.comment?.trim();

  return (
    <section
      aria-label="Returned for changes"
      className="flex gap-3 rounded-ml bg-error-bg px-4 py-3.5"
    >
      <Danger
        variant="Bulk"
        size={22}
        aria-hidden="true"
        className="mt-px shrink-0 text-danger"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 text-[14px] leading-[1.3] text-neutrals-900">
        {review ? (
          <>
            <p className="break-words font-semibold">
              Returned by {actorLabel(review, currentUserId, plan)}
              {review.stage ? ` (${stageName(review.stage)})` : ""} ·{" "}
              {formatReviewDate(review.created_at)}
            </p>
            {comment && (
              <p className="whitespace-pre-line break-words">
                &quot;{comment}&quot;
              </p>
            )}
          </>
        ) : (
          <>
            <p className="font-semibold">Returned for changes</p>
            <p className="break-words">
              Check the review history for the reviewer&apos;s feedback.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
