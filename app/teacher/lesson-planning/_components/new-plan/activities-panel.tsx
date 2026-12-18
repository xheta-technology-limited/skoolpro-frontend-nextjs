"use client";

import { useState, type DragEvent } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Add, CloseCircle, More2 } from "iconsax-reactjs";
import clsx from "clsx";

import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";

import CompactInput from "./compact-input";
import PlanPanel from "./panel";

const MAX_ACTIVITIES = 30;

/** Panel 4: the run of activities that fills the lesson. */
export default function ActivitiesPanel({ readOnly = false }: { readOnly?: boolean }) {
  const { control } = useFormContext<LessonPlanFormData>();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "activities",
  });

  const activities = useWatch({ control, name: "activities" }) ?? [];
  const lessonDurationValue = useWatch({ control, name: "duration_minutes" });

  const plannedMinutes = activities.reduce((sum, activity) => {
    const raw = activity?.duration_minutes?.trim() ?? "";
    if (raw === "") return sum;
    const minutes = Number(raw);
    return Number.isFinite(minutes) && minutes > 0 ? sum + minutes : sum;
  }, 0);

  const durationRaw = lessonDurationValue?.trim() ?? "";
  const lessonDuration = /^\d+$/.test(durationRaw) ? Number(durationRaw) : null;
  const isOverPlanned =
    lessonDuration !== null && plannedMinutes > lessonDuration;
  const totalLabel =
    lessonDuration !== null
      ? `${plannedMinutes} of ${lessonDuration} min planned`
      : `${plannedMinutes} min planned`;

  const isFull = fields.length >= MAX_ACTIVITIES;
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const handleDragStart = (
    event: DragEvent<HTMLElement>,
    index: number
  ) => {
    if (readOnly) return;
    setDragIndex(index);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  };

  const handleDrop = (event: DragEvent<HTMLLIElement>, index: number) => {
    if (readOnly) return;
    event.preventDefault();
    if (dragIndex !== null && dragIndex !== index) {
      move(dragIndex, index);
    }
    setDragIndex(null);
  };

  return (
    <PlanPanel number={4} title="Activities">
      {fields.length === 0 ? (
        <p className="text-[12px] text-neutrals-700">No activities yet</p>
      ) : (
        <div className="flex flex-col gap-2">
          <p
            className={clsx(
              "self-end text-[12px] leading-[1.3]",
              isOverPlanned ? "text-warning-300" : "text-neutrals-700"
            )}
          >
            {totalLabel}
          </p>

          <div
            className={clsx(
              "flex items-center gap-2.5 text-[12px] font-medium leading-[1.3] text-neutrals-700",
              !readOnly && "pl-7"
            )}
          >
            <span className="flex-1">Activity</span>
            <span className="w-[72px]">Minutes</span>
            {!readOnly && <span aria-hidden="true" className="w-[22px]" />}
          </div>

          <ul className="flex flex-col gap-2">
            {fields.map((field, index) => (
              <li
                key={field.id}
                onDragOver={(event) => {
                  if (readOnly || dragIndex === null) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                }}
                onDrop={(event) => handleDrop(event, index)}
                className={clsx(
                  "flex flex-col gap-2.5",
                  dragIndex === index && "opacity-50"
                )}
              >
                <div className="flex items-center gap-2.5">
                  {!readOnly && (
                    <span
                      role="button"
                      tabIndex={0}
                      draggable
                      aria-label={`Reorder activity ${index + 1}. Drag or use the up and down arrow keys.`}
                      onDragStart={(event) => handleDragStart(event, index)}
                      onDragEnd={() => setDragIndex(null)}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowUp" && index > 0) {
                          event.preventDefault();
                          move(index, index - 1);
                        } else if (
                          event.key === "ArrowDown" &&
                          index < fields.length - 1
                        ) {
                          event.preventDefault();
                          move(index, index + 1);
                        }
                      }}
                      className="flex shrink-0 cursor-grab touch-none items-center justify-center text-neutrals-400 outline-none select-none focus-visible:ring-2 focus-visible:ring-primary-500 active:cursor-grabbing"
                    >
                      <More2 variant="Bulk" size={18} />
                    </span>
                  )}

                  <CompactInput
                    name={`activities.${index}.title`}
                    placeholder="Activity title"
                    maxLength={255}
                    disabled={readOnly}
                    className="min-w-0 flex-1"
                  />

                  <CompactInput
                    name={`activities.${index}.duration_minutes`}
                    placeholder="Min"
                    inputMode="numeric"
                    maxLength={3}
                    disabled={readOnly}
                    className="w-[72px]"
                  />

                  {!readOnly && (
                    <button
                      type="button"
                      aria-label={`Remove activity ${index + 1}`}
                      onClick={() => remove(index)}
                      className="shrink-0 cursor-pointer text-neutrals-400 transition-colors hover:text-error-200"
                    >
                      <CloseCircle variant="Bulk" size={22} />
                    </button>
                  )}
                </div>

                <CompactInput
                  name={`activities.${index}.description`}
                  placeholder="Description"
                  maxLength={5000}
                  disabled={readOnly}
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {!readOnly && (
        <div>
          <button
            type="button"
            disabled={isFull}
            onClick={() =>
              append({ title: "", description: "", duration_minutes: "" })
            }
            className="flex cursor-pointer items-center justify-center gap-2 self-start rounded-[28px] border border-primary-100 bg-white px-[18px] py-[7px] text-[12px] leading-[1.3] text-neutrals-900 transition-colors hover:bg-primary-bg focus:border-primary-500 disabled:cursor-not-allowed disabled:border-primary-200 disabled:text-neutral-200"
          >
            <Add variant="Bulk" size={14} />
            Activity
          </button>
        </div>
      )}

      {isFull && (
        <p className="text-[12px] text-warning-300">
          A plan holds {MAX_ACTIVITIES} activities at most.
        </p>
      )}
    </PlanPanel>
  );
}
