"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { Add, CloseCircle } from "iconsax-reactjs";

import { Button } from "@/components/ui/custom-button";
import { Input } from "@/components/ui/form";
import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";

import PlanPanel from "./panel";

const MAX_ACTIVITIES = 30;

/** Panel 4: the run of activities that fills the lesson. */
export default function ActivitiesPanel() {
  const { control } = useFormContext<LessonPlanFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "activities",
  });

  const isFull = fields.length >= MAX_ACTIVITIES;

  return (
    <PlanPanel number={4} title="Activities">
      {fields.length === 0 ? (
        <p className="text-[12px] text-neutrals-700">No activities yet</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {fields.map((field, index) => (
            <li
              key={field.id}
              className="flex flex-col gap-3 rounded-ml border border-grays-borders p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-neutrals-700">
                  Activity {index + 1}
                </span>
                <button
                  type="button"
                  aria-label={`Remove activity ${index + 1}`}
                  onClick={() => remove(index)}
                  className="cursor-pointer text-neutrals-400 transition-colors hover:text-error-200"
                >
                  <CloseCircle variant="Bulk" size={18} />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_100px]">
                <Input
                  name={`activities.${index}.title`}
                  label="Title *"
                  maxLength={255}
                />
                <Input
                  name={`activities.${index}.duration_minutes`}
                  label="Minutes"
                  inputMode="numeric"
                />
              </div>

              <Input
                name={`activities.${index}.description`}
                label="Description"
                maxLength={5000}
              />
            </li>
          ))}
        </ul>
      )}

      <div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={<Add variant="Bulk" size={16} />}
          disabled={isFull}
          onClick={() =>
            append({ title: "", description: "", duration_minutes: "" })
          }
        >
          Activity
        </Button>
      </div>

      {isFull && (
        <p className="text-[12px] text-warning-300">
          A plan holds {MAX_ACTIVITIES} activities at most.
        </p>
      )}
    </PlanPanel>
  );
}
