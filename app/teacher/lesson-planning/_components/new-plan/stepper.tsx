import { TickCircle } from "iconsax-reactjs";

import type { LessonPlanStatus } from "@/features/lesson-plans/types/api/lesson-plan";
import { cn } from "@/lib/utils";

const STEPS = ["Draft", "Submitted", "Returned", "Published"] as const;

type Step = (typeof STEPS)[number];
type StepState = "passed" | "current" | "upcoming";

/**
 * Where each status leaves the bar. `Returned` is a loop back rather than a
 * milestone, so a published plan never marks it and an awaiting-principal plan
 * sits on `Published`.
 */
const STEP_STATES: Record<LessonPlanStatus, Record<Step, StepState>> = {
  draft: {
    Draft: "current",
    Submitted: "upcoming",
    Returned: "upcoming",
    Published: "upcoming",
  },
  submitted: {
    Draft: "passed",
    Submitted: "current",
    Returned: "upcoming",
    Published: "upcoming",
  },
  awaiting_principal: {
    Draft: "passed",
    Submitted: "passed",
    Returned: "upcoming",
    Published: "current",
  },
  returned: {
    Draft: "passed",
    Submitted: "passed",
    Returned: "current",
    Published: "upcoming",
  },
  published: {
    Draft: "passed",
    Submitted: "passed",
    Returned: "upcoming",
    Published: "passed",
  },
};

/** The wash behind the current cell; the design only draws the returned one. */
const CURRENT_BACKGROUND: Record<LessonPlanStatus, string> = {
  draft: "bg-primary-bg",
  submitted: "bg-primary-bg",
  awaiting_principal: "bg-primary-bg",
  returned: "bg-error-bg",
  published: "bg-ok/10",
};

/**
 * Where the plan sits in the review cycle: passed steps carry a tick and a green
 * label, the current one is tinted and semibold, and upcoming steps stay grey.
 */
export default function LessonPlanStepper({
  status = "draft",
}: {
  status?: LessonPlanStatus;
}) {
  return (
    <div className="flex overflow-hidden rounded-ml border border-grays-borders bg-white">
      {STEPS.map((step) => {
        const state = STEP_STATES[status][step];
        const isCurrent = state === "current";
        const isPassed = state === "passed";

        return (
          <div
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            className={cn(
              "flex flex-1 flex-col gap-0.5 px-3.5 py-2.5",
              isCurrent && CURRENT_BACKGROUND[status]
            )}
          >
            {isPassed && (
              <TickCircle
                variant="Bulk"
                size={16}
                className="text-ok"
                aria-hidden
              />
            )}
            <span
              className={cn(
                "text-[13px]",
                isPassed && "text-ok",
                isCurrent && "font-semibold text-primary",
                state === "upcoming" && "text-neutrals-700"
              )}
            >
              {isPassed && <span className="sr-only">Completed: </span>}
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}
