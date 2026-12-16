"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Add } from "iconsax-reactjs";

import { TextArea } from "@/components/ui/form";
import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";
import type { TeachingMethod } from "@/features/lesson-plans/api/get-teaching-methods";
import { cn } from "@/lib/utils";

import PlanPanel from "./panel";

const MAX_METHODS = 20;
const MAX_METHOD_LENGTH = 50;

const chipClass = (isSelected: boolean, isDashed = false) =>
  cn(
    "flex cursor-pointer items-center gap-1 rounded-round px-3 py-1 text-[12px] transition-colors",
    isDashed ? "border border-dashed" : "border",
    isSelected
      ? "border-primary bg-primary-bg text-primary"
      : "border-grays-borders bg-white text-neutrals-700 hover:border-primary-200",
    isDashed && !isSelected && "border-primary"
  );

/** Panel 3: method chips, the resources note and the introduction. */
export default function ApproachPanel({
  methods,
}: {
  methods: TeachingMethod[];
}) {
  const { control, setValue } = useFormContext<LessonPlanFormData>();
  const selectedMethods =
    useWatch({ control, name: "teaching_methods" }) ?? [];
  const [isAddingOther, setIsAddingOther] = useState(false);
  const [otherMethod, setOtherMethod] = useState("");

  const catalogValues = new Set(methods.map((method) => method.value));
  const customMethods = selectedMethods.filter(
    (method) => !catalogValues.has(method)
  );

  const toggleMethod = (value: string) => {
    if (selectedMethods.includes(value)) {
      setValue(
        "teaching_methods",
        selectedMethods.filter((method) => method !== value),
        { shouldValidate: true }
      );
      return;
    }

    if (selectedMethods.length >= MAX_METHODS) return;
    setValue("teaching_methods", [...selectedMethods, value], {
      shouldValidate: true,
    });
  };

  const addOtherMethod = () => {
    const value = otherMethod.trim();
    if (!value || value.length > MAX_METHOD_LENGTH) return;
    if (selectedMethods.length >= MAX_METHODS) return;

    setValue("teaching_methods", [...selectedMethods, value], {
      shouldValidate: true,
    });
    setOtherMethod("");
    setIsAddingOther(false);
  };

  return (
    <PlanPanel number={3} title="Teaching approach">
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-medium text-neutrals-700">
          Teaching methods
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {methods.map((method) => {
            const isSelected = selectedMethods.includes(method.value);

            return (
              <button
                key={method.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleMethod(method.value)}
                className={chipClass(isSelected)}
              >
                {method.label}
              </button>
            );
          })}

          {customMethods.map((method) => (
            <button
              key={method}
              type="button"
              aria-pressed
              onClick={() => toggleMethod(method)}
              className={chipClass(true)}
            >
              {method}
            </button>
          ))}

          {!isAddingOther && (
            <button
              type="button"
              onClick={() => setIsAddingOther(true)}
              disabled={selectedMethods.length >= MAX_METHODS}
              className={cn(
                chipClass(false, true),
                "disabled:cursor-not-allowed disabled:opacity-50"
              )}
            >
              <Add variant="Bulk" size={14} />
              Other…
            </button>
          )}
        </div>

        {isAddingOther && (
          <div className="mt-1 flex items-center gap-2">
            <input
              value={otherMethod}
              onChange={(event) => setOtherMethod(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addOtherMethod();
                }
                if (event.key === "Escape") setIsAddingOther(false);
              }}
              maxLength={MAX_METHOD_LENGTH}
              autoFocus
              placeholder="Name the method"
              aria-label="Name the method"
              className="h-11 w-full rounded-ml bg-primary-bg px-ml text-[0.875rem] text-neutrals-900 placeholder:text-neutrals-400 focus:bg-transparent focus:outline-1 focus:outline-primary-500"
            />
            <button
              type="button"
              onClick={addOtherMethod}
              className={chipClass(false)}
            >
              Add
            </button>
          </div>
        )}
      </div>

      <TextArea
        name="teaching_resources"
        label="Teaching resources (notes)"
        maxLength={5000}
      />

      <TextArea
        name="introduction"
        label="Introduction"
        maxLength={10000}
        className="h-36"
      />
    </PlanPanel>
  );
}
