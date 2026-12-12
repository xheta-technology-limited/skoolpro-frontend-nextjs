"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";

import { Input, Select } from "@/components/ui/form";
import {
  CURRICULUM_EXAM_BODY_OPTIONS,
  CURRICULUM_FRAMEWORK_OPTIONS,
} from "@/features/curricula/constants";

export const DESCRIPTION_MAX = 200;

// Local checkbox: no shared Checkbox component matches the design's plain
// checkbox rows. Swap this out if one turns up.
function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px] text-neutrals-900">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 cursor-pointer rounded accent-primary"
      />
      {label}
    </label>
  );
}

interface Props {
  // Defaults to the backend's framework enum; pass a fetched list here if
  // it ever becomes API-driven.
  frameworkOptions?: { value: string; label: string }[];
  examBodyOptions?: { value: string; label: string }[];
}

/**
 * The shared curriculum form body: name, code, framework, exam bodies and
 * description. Expects a surrounding `FormProvider`.
 */
export default function CurriculumFormFields({
  frameworkOptions = CURRICULUM_FRAMEWORK_OPTIONS,
  examBodyOptions = CURRICULUM_EXAM_BODY_OPTIONS,
}: Props) {
  const { control, register } = useFormContext();

  const description = useWatch({ control, name: "description" }) ?? "";

  return (
    <>
      <div className="flex flex-col gap-3">
        <Input name="name" label="Enter name" />
        <Input name="code" label="Enter code" />
        <Select
          name="framework"
          placeholder="Select framework"
          options={frameworkOptions}
        />
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-[14px] font-medium text-neutrals-900">
          Exam bodies
        </span>
        <Controller
          name="exam_bodies"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {examBodyOptions.map((option) => (
                <CheckboxField
                  key={option.value}
                  label={option.label}
                  checked={(field.value ?? []).includes(option.value)}
                  onChange={(next) =>
                    field.onChange(
                      next
                        ? [...(field.value ?? []), option.value]
                        : (field.value ?? []).filter(
                            (value: string) => value !== option.value
                          )
                    )
                  }
                />
              ))}
            </div>
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <textarea
          {...register("description")}
          placeholder="Description"
          maxLength={DESCRIPTION_MAX}
          aria-label="Description"
          className="min-h-23 w-full resize-y rounded-2xl bg-[#F5F5FF] px-5 py-4 text-[14px] text-neutrals-900 outline-none placeholder:text-neutrals-400 focus:bg-transparent focus:outline-1 focus:outline-primary-500"
        />
        <span className="self-end text-[11px] text-neutrals-400">
          {description.length}/{DESCRIPTION_MAX}
        </span>
      </div>
    </>
  );
}
