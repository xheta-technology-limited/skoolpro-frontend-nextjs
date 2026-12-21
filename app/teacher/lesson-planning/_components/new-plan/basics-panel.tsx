"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";

import { DatePicker, Input, Select } from "@/components/ui/form";
import type { SelectOption } from "@/components/ui/form/select/select";
import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";

import PlanPanel from "./panel";

type BasicsPanelProps = {
  allocationOptions: SelectOption[];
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
  /** Existing plans can't change their class/subject or term. */
  lockPlacement?: boolean;
  readOnly?: boolean;
  onAllocationChange: (previousId: string, allocationId: string) => void;
  onTopicChange: (previousTopicId: string, topicId: string) => void;
  onSchemeEntryChange: (entryId: string) => void;
};

/** Panel 1: which class, which topic, and when. */
export default function BasicsPanel({
  allocationOptions,
  termOptions,
  isTermLoading,
  termError,
  topicOptions,
  hasSyllabus,
  isSyllabusPending,
  entryOptions,
  lockPlacement = false,
  readOnly = false,
  onAllocationChange,
  onTopicChange,
  onSchemeEntryChange,
}: BasicsPanelProps) {
  const { control } = useFormContext<LessonPlanFormData>();
  const schemeEntryId = useWatch({ control, name: "scheme_entry_id" });
  const hasSchemeEntry = Boolean(schemeEntryId);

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
              options={allocationOptions}
              searchable
              disabled={readOnly || lockPlacement}
              locked={lockPlacement}
              value={field.value}
              onChange={(value) => {
                const previous = field.value;
                field.onChange(value);
                onAllocationChange(previous, value);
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
              options={termOptions}
              isLoading={isTermLoading}
              value={field.value}
              onChange={field.onChange}
              // The teacher picks the term, including one they're planning
              // ahead for; only disabled while there is nothing to choose.
              disabled={
                readOnly ||
                lockPlacement ||
                isTermLoading ||
                termOptions.length === 0
              }
              locked={lockPlacement}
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
            options={topicOptions}
            searchable
            isLoading={isSyllabusPending}
            disabled={readOnly || !hasSyllabus}
            value={field.value}
            onChange={(value) => {
              const previous = field.value;
              field.onChange(value);
              onTopicChange(previous, value);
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
              options={entryOptions}
              searchable
              disabled={readOnly}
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
        <div className="flex flex-col">
          <Input
            name="week_number"
            label="Week"
            inputMode="numeric"
            disabled={readOnly || hasSchemeEntry}
          />
          {hasSchemeEntry && (
            <p className="-mt-1 text-[12px] text-neutrals-700">
              The linked scheme entry supplies the week.
            </p>
          )}
        </div>
        <DatePicker
          name="planned_date"
          label="Planned date"
          clearable
          disabled={readOnly}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="title"
          label="Title *"
          maxLength={255}
          disabled={readOnly}
        />
        <Input
          name="duration_minutes"
          label="Duration (minutes) *"
          inputMode="numeric"
          disabled={readOnly}
        />
      </div>
    </PlanPanel>
  );
}
