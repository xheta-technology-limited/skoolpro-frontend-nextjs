"use client";

import { Controller, useFormContext } from "react-hook-form";

import { DatePicker, Input, Select } from "@/components/ui/form";
import type { SelectOption } from "@/components/ui/form/select/select";
import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";
import type { MyTeachingAllocation } from "@/features/teaching/types/api/my-teaching";

import PlanPanel from "./panel";

type BasicsPanelProps = {
  allocations: MyTeachingAllocation[];
  /** Terms of the current year; one option when `/me/teaching` names the term. */
  termOptions: SelectOption[];
  isTermLoading: boolean;
  /** Set when the terms can't be read or the year has none; shown inline. */
  termError?: string;
  topicOptions: SelectOption[];
  hasSyllabus: boolean;
  isSyllabusPending: boolean;
  /** Empty when the allocation has no scheme, or its entries aren't readable. */
  entryOptions: SelectOption[];
  onAllocationChange: (allocationId: string) => void;
  onTopicChange: (topicId: string) => void;
  onSchemeEntryChange: (entryId: string) => void;
};

/** Panel 1: which class, which topic, and when. */
export default function BasicsPanel({
  allocations,
  termOptions,
  isTermLoading,
  termError,
  topicOptions,
  hasSyllabus,
  isSyllabusPending,
  entryOptions,
  onAllocationChange,
  onTopicChange,
  onSchemeEntryChange,
}: BasicsPanelProps) {
  const { control } = useFormContext<LessonPlanFormData>();

  const allocationOptions: SelectOption[] = allocations.map((allocation) => ({
    value: allocation.id,
    label: `${allocation.subject.name} · ${allocation.class_section.name}`,
  }));

  return (
    <PlanPanel number={1} title="What and when">
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="teaching_allocation_id"
          control={control}
          render={({ field }) => (
            <Select
              name="teaching_allocation_id"
              label="Class & subject"
              placeholder="Select class & subject"
              options={allocationOptions}
              searchable
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                onAllocationChange(value);
              }}
            />
          )}
        />

        <Controller
          name="academic_term_id"
          control={control}
          render={({ field }) => (
            <Select
              name="academic_term_id"
              label="Term"
              placeholder="Select term"
              options={termOptions}
              isLoading={isTermLoading}
              value={field.value}
              onChange={field.onChange}
              // One term means there is nothing to choose; show it read-only
              // like the design, and only open the picker when a choice exists.
              disabled={isTermLoading || termOptions.length <= 1}
            />
          )}
        />
      </div>

      {termError && (
        <p className="-mt-2 text-[12px] text-warning-300">{termError}</p>
      )}

      <Controller
        name="curriculum_topic_id"
        control={control}
        render={({ field }) => (
          <Select
            name="curriculum_topic_id"
            label="Topic *"
            placeholder={
              hasSyllabus ? "Select topic" : "No published syllabus yet"
            }
            options={topicOptions}
            searchable
            isLoading={isSyllabusPending}
            disabled={!hasSyllabus}
            value={field.value}
            onChange={(value) => {
              field.onChange(value);
              onTopicChange(value);
            }}
          />
        )}
      />
      <p className="-mt-2 text-[12px] text-neutrals-700">
        {hasSyllabus
          ? "Topics come from the syllabus for the class's subject and level."
          : "This class has no published syllabus yet, so a plan can't be created."}
      </p>

      {entryOptions.length > 0 && (
        <Controller
          name="scheme_entry_id"
          control={control}
          render={({ field }) => (
            <Select
              name="scheme_entry_id"
              label="Scheme entry · optional"
              placeholder="Select scheme entry"
              options={entryOptions}
              searchable
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                onSchemeEntryChange(value);
              }}
            />
          )}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="week_number" label="Week" inputMode="numeric" />
        <DatePicker name="planned_date" label="Planned date" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="title" label="Title *" maxLength={255} />
        <Input
          name="duration_minutes"
          label="Duration (minutes) *"
          inputMode="numeric"
        />
      </div>
    </PlanPanel>
  );
}
