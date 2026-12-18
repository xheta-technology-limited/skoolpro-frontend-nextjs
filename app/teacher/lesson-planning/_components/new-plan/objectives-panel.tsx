"use client";

import { useState, type DragEvent } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Add, CloseCircle, More2 } from "iconsax-reactjs";

import { Button } from "@/components/ui/custom-button";
import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";
import type { LessonPlanObjective } from "@/features/lesson-plans/types/api/lesson-plan";
import type { SyllabusTreeObjective } from "@/features/lesson-plans/types/api/syllabus-tree";
import { cn } from "@/lib/utils";

import PlanPanel from "./panel";

const MAX_OBJECTIVES = 30;

/** An eligible syllabus objective with the reference line shown under it. */
export type ObjectiveOption = SyllabusTreeObjective & {
  /** e.g. `T2.1 · NG-M2.1`, or `T2 Fractions (parent)`. */
  reference: string | null;
};

type BadgeMeta = { label: string; className: string };

const BLOOM_BADGES: Record<string, BadgeMeta> = {
  remember: { label: "Remember", className: "bg-secondary-100 text-secondary-900" },
  understand: { label: "Understand", className: "bg-sky-soft text-sky" },
  apply: { label: "Apply", className: "bg-ok-soft text-ok" },
  analyse: { label: "Analyse", className: "bg-violet-soft text-violet" },
  analyze: { label: "Analyse", className: "bg-violet-soft text-violet" },
  evaluate: { label: "Evaluate", className: "bg-violet-soft text-violet" },
  create: { label: "Create", className: "bg-violet-soft text-violet" },
};

const CUSTOM_BADGE: BadgeMeta = {
  label: "custom",
  className: "bg-grays-borders text-neutrals-700",
};

/** Bloom badge for a syllabus objective; the tree's label wins over the slug. */
function bloomBadge(
  level: string | null | undefined,
  label: string | null | undefined
): BadgeMeta | null {
  const meta = level ? BLOOM_BADGES[level.toLowerCase()] : undefined;
  const text = label || meta?.label;
  if (!text) return null;
  return {
    label: text,
    className: meta?.className ?? "bg-violet-soft text-violet",
  };
}

type ObjectiveRow = {
  key: string;
  objectiveId: string;
  statement: string;
  selected: boolean;
  /** Index in the form's `objectives` array; null when not selected. */
  fieldIndex: number | null;
  reference: string | null;
  badge: BadgeMeta | null;
};

type ObjectivesPanelProps = {
  /** Objectives of the chosen topic, its parent and its subtopics. */
  allowedObjectives: ObjectiveOption[];
  /** Saved objectives on an existing plan, for metadata missing from the tree. */
  savedObjectives?: Pick<
    LessonPlanObjective,
    "learning_objective_id" | "bloom_level"
  >[];
  hasTopic: boolean;
  isLoading?: boolean;
  readOnly?: boolean;
};

/** Panel 2: tick syllabus objectives or write your own, in the order saved. */
export default function ObjectivesPanel({
  allowedObjectives,
  savedObjectives,
  hasTopic,
  isLoading = false,
  readOnly = false,
}: ObjectivesPanelProps) {
  const { control } = useFormContext<LessonPlanFormData>();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "objectives",
  });
  const [customStatement, setCustomStatement] = useState("");
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const isFull = fields.length >= MAX_OBJECTIVES;

  const optionsById = new Map(
    allowedObjectives.map((option) => [option.id, option])
  );
  const savedBloomById = new Map(
    (savedObjectives ?? [])
      .filter((objective) => objective.learning_objective_id)
      .map((objective) => [
        objective.learning_objective_id as string,
        objective.bloom_level,
      ])
  );

  const selectedRows: ObjectiveRow[] = fields.map((field, index) => {
    const objectiveId = field.learning_objective_id;
    const option = objectiveId ? optionsById.get(objectiveId) : undefined;
    const isCustom = objectiveId === "";

    return {
      key: field.id,
      objectiveId,
      statement: field.statement,
      selected: true,
      fieldIndex: index,
      reference: option?.reference ?? null,
      badge: isCustom
        ? CUSTOM_BADGE
        : bloomBadge(
            option?.bloom_level ?? savedBloomById.get(objectiveId),
            option?.bloom_label
          ),
    };
  });

  const pickedIds = new Set(
    fields
      .map((field) => field.learning_objective_id)
      .filter((id) => id !== "")
  );
  const unselectedRows: ObjectiveRow[] = readOnly
    ? []
    : allowedObjectives
        .filter((option) => !pickedIds.has(option.id))
        .map((option) => ({
          key: option.id,
          objectiveId: option.id,
          statement: option.statement,
          selected: false,
          fieldIndex: null,
          reference: option.reference,
          badge: bloomBadge(option.bloom_level, option.bloom_label),
        }));

  const rows = [...selectedRows, ...unselectedRows];

  const toggleObjective = (row: ObjectiveRow) => {
    if (readOnly) return;

    if (row.selected) {
      if (row.fieldIndex !== null) remove(row.fieldIndex);
      return;
    }

    if (isFull) return;
    const option = optionsById.get(row.objectiveId);
    if (!option) return;

    append({
      learning_objective_id: option.id,
      custom_statement: "",
      statement: option.statement,
    });
  };

  const closeComposer = () => {
    setIsComposerOpen(false);
    setCustomStatement("");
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
    closeComposer();
  };

  const handleDragStart = (
    event: DragEvent<HTMLElement>,
    fieldIndex: number
  ) => {
    if (readOnly) return;
    setDragIndex(fieldIndex);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(fieldIndex));
  };

  const handleDrop = (event: DragEvent<HTMLLIElement>, targetIndex: number) => {
    if (readOnly) return;
    event.preventDefault();
    if (dragIndex !== null && dragIndex !== targetIndex) {
      move(dragIndex, targetIndex);
    }
    setDragIndex(null);
  };

  return (
    <PlanPanel
      number={2}
      title="Objectives"
      description={
        hasTopic
          ? readOnly
            ? "Pick from the syllabus (this topic, its parent, or its subtopics) or write your own."
            : "Pick from the syllabus (this topic, its parent, or its subtopics) or write your own. Drag the handle to reorder — the order is saved and shown to reviewers and families."
          : undefined
      }
    >
      {!hasTopic ? (
        <p className="text-[12px] text-neutrals-700">
          {readOnly
            ? "No topic set for this lesson plan."
            : "Choose a topic to see its objectives."}
        </p>
      ) : (
        <>
          {rows.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {rows.map((row) => (
                <li
                  key={row.key}
                  onDragOver={
                    row.selected && !readOnly
                      ? (event) => {
                          if (dragIndex === null) return;
                          event.preventDefault();
                          event.dataTransfer.dropEffect = "move";
                        }
                      : undefined
                  }
                  onDrop={
                    row.selected && !readOnly
                      ? (event) =>
                          handleDrop(event, row.fieldIndex as number)
                      : undefined
                  }
                  className={cn(
                    "flex items-center gap-2.5 rounded-m border border-grays-borders px-3 py-2.5",
                    row.selected ? "bg-primary-bg" : "bg-white",
                    row.selected &&
                      dragIndex !== null &&
                      dragIndex === row.fieldIndex &&
                      "opacity-50"
                  )}
                >
                  {!readOnly && (
                    <span
                      role={row.selected ? "button" : undefined}
                      tabIndex={row.selected ? 0 : undefined}
                      aria-hidden={row.selected ? undefined : true}
                      aria-label={
                        row.selected && row.fieldIndex !== null
                          ? `Reorder objective ${row.fieldIndex + 1}. Drag or use the up and down arrow keys.`
                          : undefined
                      }
                      draggable={row.selected}
                      onDragStart={
                        row.selected && row.fieldIndex !== null
                          ? (event) =>
                              handleDragStart(event, row.fieldIndex as number)
                          : undefined
                      }
                      onDragEnd={
                        row.selected ? () => setDragIndex(null) : undefined
                      }
                      onKeyDown={
                        row.selected && row.fieldIndex !== null
                          ? (event) => {
                              const index = row.fieldIndex as number;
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
                            }
                          : undefined
                      }
                      className={cn(
                        "flex shrink-0 items-center justify-center outline-none",
                        row.selected
                          ? "cursor-grab touch-none text-neutrals-400 select-none focus-visible:ring-2 focus-visible:ring-primary-500 active:cursor-grabbing"
                          : "text-primary-100"
                      )}
                    >
                      <More2 variant="Bulk" size={18} />
                    </span>
                  )}

                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={row.selected}
                    aria-label={`${row.selected ? "Remove" : "Add"} objective: ${row.statement}`}
                    disabled={readOnly || (!row.selected && isFull)}
                    onClick={() => toggleObjective(row)}
                    className={cn(
                      "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                      row.selected
                        ? "border-primary bg-primary text-white"
                        : "border-primary-100 bg-white",
                      !readOnly &&
                        !row.selected &&
                        isFull &&
                        "cursor-not-allowed opacity-60",
                      readOnly && "cursor-default"
                    )}
                  >
                    {row.selected && (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M2.5 6.2L5 8.6L9.5 3.6"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className="text-[14px] leading-[1.3] break-words text-neutrals-900">
                      {row.statement}
                    </span>
                    {row.reference && (
                      <span className="text-[12px] leading-[1.3] text-neutrals-700">
                        {row.reference}
                      </span>
                    )}
                  </div>

                  {row.badge && (
                    <span
                      className={cn(
                        "shrink-0 rounded-[28px] px-[10px] py-[3px] text-[11px] leading-[1.3] font-medium",
                        row.badge.className
                      )}
                    >
                      {row.badge.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : isLoading ? (
            <p className="text-[12px] text-neutrals-700">
              Loading objectives…
            </p>
          ) : (
            <p className="text-[12px] text-neutrals-700">
              {readOnly
                ? "No objectives added."
                : "No syllabus objectives for this topic yet — add a custom objective."}
            </p>
          )}

          {!readOnly && (
            <>
              {isComposerOpen ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    addCustomObjective();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    autoFocus
                    value={customStatement}
                    onChange={(event) => setCustomStatement(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        event.preventDefault();
                        closeComposer();
                      }
                    }}
                    maxLength={1000}
                    placeholder="Write your own objective"
                    aria-label="Write your own objective"
                    className="h-10 w-full rounded-ml bg-primary-bg px-3 text-[13px] text-neutrals-900 placeholder:text-neutrals-400 focus:bg-white focus:outline-1 focus:outline-primary-500"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    disabled={isFull || customStatement.trim() === ""}
                  >
                    Add
                  </Button>
                  <button
                    type="button"
                    aria-label="Cancel custom objective"
                    onClick={closeComposer}
                    className="shrink-0 cursor-pointer text-neutrals-400 transition-colors hover:text-error-200"
                  >
                    <CloseCircle variant="Bulk" size={22} />
                  </button>
                </form>
              ) : (
                <div>
                  <button
                    type="button"
                    disabled={isFull}
                    onClick={() => {
                      if (readOnly || isFull) return;
                      setIsComposerOpen(true);
                    }}
                    className="flex cursor-pointer items-center justify-center gap-2 self-start rounded-[28px] border border-primary-100 bg-white px-[18px] py-[7px] text-[12px] leading-[1.3] text-neutrals-900 transition-colors hover:bg-primary-bg focus:border-primary-500 disabled:cursor-not-allowed disabled:border-primary-200 disabled:text-neutrals-200"
                  >
                    <Add variant="Bulk" size={14} />
                    Custom objective
                  </button>
                </div>
              )}

              {isFull && (
                <p className="text-[12px] text-warning-300">
                  A plan holds {MAX_OBJECTIVES} objectives at most.
                </p>
              )}
            </>
          )}
        </>
      )}
    </PlanPanel>
  );
}
