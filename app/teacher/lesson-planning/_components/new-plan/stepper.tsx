import { cn } from "@/lib/utils";

const STEPS = ["Draft", "Submitted", "Returned", "Published"] as const;

/**
 * Where the plan sits in the review cycle. A new plan is always a draft, so the
 * strip stays static here and becomes live on the existing-plan screen.
 */
export default function LessonPlanStepper({
  active = "Draft",
}: {
  active?: (typeof STEPS)[number];
}) {
  return (
    <div className="flex overflow-hidden rounded-ml border border-grays-borders bg-white">
      {STEPS.map((step) => {
        const isActive = step === active;

        return (
          <div
            key={step}
            aria-current={isActive ? "step" : undefined}
            className={cn(
              "flex flex-1 items-center px-3.5 py-2.5",
              isActive && "bg-primary-bg"
            )}
          >
            <span
              className={cn(
                "text-[13px]",
                isActive
                  ? "font-medium text-primary"
                  : "text-neutrals-700"
              )}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}
