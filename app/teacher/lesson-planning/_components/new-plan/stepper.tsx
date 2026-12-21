import { TickCircle } from "iconsax-reactjs";

import type { LessonPlanStatus } from "@/features/lesson-plans/types/api/lesson-plan";
import { cn } from "@/lib/utils";

const STEPS = ["Draft", "Submitted", "Returned", "Published"] as const;

type Step = (typeof STEPS)[number];
type StepState = "passed" | "current" | "upcoming" | "optional";

/**
 * Where each status leaves the bar. `Returned` is an optional branch for plans
 * a reviewer sends back, not a required milestone: approval goes straight from
 * `submitted` to `published`, so `Returned` stays muted unless the plan is
 * actually back with its author.
 */
const STEP_STATES: Record<LessonPlanStatus, Record<Step, StepState>> = {
  draft: {
    Draft: "current",
    Submitted: "upcoming",
    Returned: "optional",
    Published: "upcoming",
  },
  submitted: {
    Draft: "passed",
    Submitted: "current",
    Returned: "optional",
    Published: "upcoming",
  },
  awaiting_principal: {
    Draft: "passed",
    Submitted: "current",
    Returned: "optional",
    Published: "upcoming",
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
    Returned: "optional",
    Published: "passed",
  },
};

/**
 * Where the plan sits in the review cycle: passed steps carry a tick and a green
 * label, the current one is tinted and semibold, upcoming steps stay grey and
 * optional branch steps are muted.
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
              isCurrent && "bg-error-bg"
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
                state === "upcoming" && "text-neutrals-700",
                state === "optional" && "text-neutrals-400"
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
