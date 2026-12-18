"use client";

import { useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Add, CloseCircle } from "iconsax-reactjs";

import { Button } from "@/components/ui/custom-button";
import { Select } from "@/components/ui/form";
import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";
import type { SyllabusTreeObjective } from "@/features/lesson-plans/types/api/syllabus-tree";

import PlanPanel from "./panel";

const MAX_OBJECTIVES = 30;

type ObjectivesPanelProps = {
  /** Objectives of the chosen topic, its parent and its subtopics. */
  allowedObjectives: SyllabusTreeObjective[];
  hasTopic: boolean;
  readOnly?: boolean;
};

/** Panel 2: pick the syllabus objectives, or write your own. */
export default function ObjectivesPanel({
  allowedObjectives,
  hasTopic,
  readOnly = false,
}: ObjectivesPanelProps) {
  const { control } = useFormContext<LessonPlanFormData>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "objectives",
  });
  const [customStatement, setCustomStatement] = useState("");

  const pickedIds = new Set(
    fields.map((field) => field.learning_objective_id).filter(Boolean)
  );
  const isFull = fields.length >= MAX_OBJECTIVES;

  const availableOptions = allowedObjectives
    .filter((objective) => !pickedIds.has(objective.id))
    .map((objective) => ({
      value: objective.id,
      label: objective.statement,
    }));

  const addSyllabusObjective = (objectiveId: string) => {
    if (readOnly) return;
    const objective = allowedObjectives.find((item) => item.id === objectiveId);
    if (!objective || isFull) return;

    append({
      learning_objective_id: objective.id,
      custom_statement: "",
      statement: objective.statement,
    });
  };

  const addCustomObjective = () => {
    if (readOnly) return;
    const statement = customStatement.trim();
    if (!statement || isFull) return;

    append({
      learning_objective_id: "",
      custom_statement: statement,
      statement,
    });
    setCustomStatement("");
  };

  return (
    <PlanPanel
      number={2}
      title="Objectives"
      description={
        hasTopic
          ? "Pick from the syllabus (this topic, its parent or its subtopics), or add your own."
          : undefined
      }
    >
      {!hasTopic ? (
        <p className="text-[12px] text-neutrals-700">
          {readOnly
            ? "No topic set for this lesson plan."
            : "Choose a topic to see its objectives."}
        </p>
      ) : readOnly ? (
        fields.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {fields.map((field) => (
              <li
                key={field.id}
                className="flex items-start justify-between gap-3 rounded-s border border-grays-borders px-3 py-2"
              >
                <span className="text-[13px] text-neutrals-900">
                  {field.statement}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[12px] text-neutrals-700">No objectives added.</p>
        )
      ) : (
        <>
          {fields.length > 0 && (
            <ul className="flex flex-col gap-2">
              {fields.map((field, index) => (
                <li
                  key={field.id}
                  className="flex items-start justify-between gap-3 rounded-s border border-grays-borders px-3 py-2"
                >
                  <span className="text-[13px] text-neutrals-900">
                    {field.statement}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove objective"
                    onClick={() => remove(index)}
                    className="shrink-0 cursor-pointer text-neutrals-400 transition-colors hover:text-error-200"
                  >
                    <CloseCircle variant="Bulk" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {availableOptions.length > 0 && (
            <Select
              name="objective-picker"
              label="Add a syllabus objective"
              placeholder="Choose an objective"
              options={availableOptions}
              searchable
              disabled={isFull}
              value=""
              onChange={addSyllabusObjective}
            />
          )}

          <div className="flex items-end gap-3">
            <input
              value={customStatement}
              onChange={(event) => setCustomStatement(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addCustomObjective();
                }
              }}
              maxLength={1000}
              placeholder="Write your own objective"
              aria-label="Write your own objective"
              disabled={isFull}
              className="h-[3.18rem] w-full rounded-ml bg-primary-bg px-ml text-[0.875rem] text-neutrals-900 placeholder:text-neutrals-400 focus:bg-transparent focus:outline-1 focus:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-60 md:text-[1rem]"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<Add variant="Bulk" size={16} />}
              disabled={isFull || customStatement.trim() === ""}
              onClick={addCustomObjective}
            >
              Add
            </Button>
          </div>

          {isFull && (
            <p className="text-[12px] text-warning-300">
              A plan holds {MAX_OBJECTIVES} objectives at most.
            </p>
          )}
        </>
      )}
    </PlanPanel>
  );
}
