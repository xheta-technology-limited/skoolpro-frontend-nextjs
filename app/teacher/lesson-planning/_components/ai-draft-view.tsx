"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { InfoCircle, MagicStar } from "iconsax-reactjs";
import { toast } from "sonner";

import { Spinner } from "@/components/animations";
import BackButton from "@/components/common/back-button/back-button";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { DatePicker, Input, Select, TextArea } from "@/components/ui/form";
import type { SelectOption } from "@/components/ui/form/select/select";
import { useGenerateLessonPlan } from "@/features/lesson-plans/api/generate-lesson-plan";
import { useGetAiUsage } from "@/features/lesson-plans/api/get-ai-usage";
import { useSchemeOfWork } from "@/features/lesson-plans/api/get-scheme-of-work";
import { useSyllabusTree } from "@/features/lesson-plans/api/get-syllabus-tree";
import { useTeachingMethods } from "@/features/lesson-plans/api/get-teaching-methods";
import { useListCurrentTerms } from "@/features/lesson-plans/api/list-current-terms";
import {
  aiDraftFormSchema,
  emptyAiDraftForm,
  type AiDraftFormData,
} from "@/features/lesson-plans/schemas/ai-draft-form-schema";
import type { AiUsageCounter } from "@/features/lesson-plans/types/api/ai-usage";
import { useGetMyTeaching } from "@/features/teaching/api/get-my-teaching";
import type { MyTeachingAllocation } from "@/features/teaching/types/api/my-teaching";
import { useProgressRouter } from "@/features/page-loader";
import { cn } from "@/lib/utils";

import { toGenerateLessonPlanPayload } from "./lesson-plan-mappers";
import { pickDefaultTerm } from "./lesson-plan-terms";

const EMPTY_ALLOCATIONS: MyTeachingAllocation[] = [];

const MAX_METHODS = 20;

const SIMULATED_OUTCOMES = [
  "Success",
  "Quota reached",
  "Unavailable",
  "Failed",
  "Not enabled",
];

const pillButtonClass =
  "flex cursor-pointer items-center justify-center gap-2 rounded-[28px] border border-primary-100 bg-white px-6 py-[11px] text-[14px] leading-[1.3] text-neutrals-900 transition-colors hover:bg-primary-bg focus:border-primary-500";

const chipClass = (isSelected: boolean) =>
  cn(
    "flex cursor-pointer items-center gap-1 rounded-round border px-3 py-1 text-[12px] leading-[1.3] transition-colors",
    isSelected
      ? "border-primary bg-primary text-white hover:bg-primary-700"
      : "border-primary bg-base-white text-primary hover:bg-primary-bg"
  );

/** Notice shown instead of the form when the teacher can't plan yet. */
function BlockedNotice({ message }: { message: string }) {
  return (
    <section className="flex flex-col gap-2 rounded-ml bg-white p-6">
      <Text scale="highlight" weight="accent" className="text-neutrals-900">
        You can&apos;t create a lesson plan yet
      </Text>
      <Text scale="content" className="text-neutrals-700">
        {message}
      </Text>
    </section>
  );
}

function SideCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-ml bg-white p-6">
      <h2 className="text-[16px] leading-[1.3] uppercase text-neutrals-700">
        {title}
      </h2>
      {children}
    </section>
  );
}

function UsageProgress({
  value,
  max,
}: {
  value: number;
  max: number | null;
}) {
  const percent = max && max > 0 ? Math.min(100, (value / max) * 100) : 0;

  return (
    <div className="flex h-2 w-40 items-center overflow-hidden rounded-[5px] bg-grays-borders">
      <span
        className="h-2 rounded-[5px] bg-primary"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

function formatResetDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : SHORT_DATE_FORMAT.format(date);
}

function usageLine(counter: AiUsageCounter, reset: string | null) {
  const used =
    counter.limit === null
      ? `${counter.used} used`
      : `${counter.used} of ${counter.limit} used`;
  return reset ? `${used} · resets ${reset}` : used;
}

/** Draft with AI: live pickers, generation call and usage card. */
export default function AiDraftView() {
  const router = useProgressRouter();
  const teachingQuery = useGetMyTeaching();
  const methodsQuery = useTeachingMethods();
  const termsQuery = useListCurrentTerms();
  const usageQuery = useGetAiUsage();
  const generatePlan = useGenerateLessonPlan();

  const form = useForm<AiDraftFormData>({
    resolver: zodResolver(aiDraftFormSchema),
    defaultValues: emptyAiDraftForm,
    mode: "onTouched",
  });
  const { control, setValue, getValues } = form;

  const allocationId = useWatch({ control, name: "teaching_allocation_id" });
  const selectedMethods =
    useWatch({ control, name: "teaching_methods" }) ?? [];

  const term = teachingQuery.data?.academic_term ?? null;
  const academicYear = teachingQuery.data?.academic_year ?? null;
  const allocations = teachingQuery.data?.allocations ?? EMPTY_ALLOCATIONS;
  const allocation = allocations.find((item) => item.id === allocationId);
  const versionId = allocation?.syllabus_version_id;
  const schemeId = allocation?.scheme?.id;

  const treeQuery = useSyllabusTree(versionId);
  const schemeQuery = useSchemeOfWork(schemeId);

  const allocationOptions = useMemo<SelectOption[]>(
    () =>
      allocations.map((item) => ({
        value: item.id,
        label: `${item.subject.name} · ${item.class_section.name}`,
      })),
    [allocations]
  );

  const termOptions = useMemo<SelectOption[]>(() => {
    const terms = termsQuery.data ?? [];
    if (terms.length > 0) {
      return terms.map((item) => ({ value: item.id, label: item.name }));
    }
    return term
      ? [
          {
            value: term.id,
            label: academicYear
              ? `${term.name} · ${academicYear.name}`
              : term.name,
          },
        ]
      : [];
  }, [academicYear, term, termsQuery.data]);

  const defaultTermId = term?.id ?? pickDefaultTerm(termsQuery.data ?? [])?.id;

  // Fill the term once; a choice the teacher makes is left alone.
  useEffect(() => {
    if (defaultTermId && !getValues("academic_term_id")) {
      setValue("academic_term_id", defaultTermId);
    }
  }, [defaultTermId, getValues, setValue]);

  const topicOptions = useMemo<SelectOption[]>(() => {
    const tree = treeQuery.data;
    return tree
      ? tree.topics.flatMap((topic) => [
          {
            value: topic.id,
            label: topic.code ? `${topic.code} · ${topic.title}` : topic.title,
          },
          ...topic.subtopics.map((subtopic) => ({
            value: subtopic.id,
            label: `— ${subtopic.title}`,
          })),
        ])
      : [];
  }, [treeQuery.data]);

  const entryOptions = useMemo<SelectOption[]>(() => {
    const entries = schemeQuery.data?.entries ?? [];
    return entries.map((entry) => ({
      value: entry.id,
      label: `Week ${entry.week_number} · ${entry.topic.title}`,
    }));
  }, [schemeQuery.data]);

  const handleAllocationChange = () => {
    setValue("curriculum_topic_id", "");
    setValue("scheme_entry_id", "");
  };

  const handleTopicChange = (nextTopicId: string) => {
    const currentEntry = getValues("scheme_entry_id");
    if (!currentEntry) return;

    const entry = schemeQuery.data?.entries.find(
      (item) => item.id === currentEntry
    );
    if (entry && entry.curriculum_topic_id !== nextTopicId) {
      setValue("scheme_entry_id", "");
    }
  };

  const handleSchemeEntryChange = (entryId: string) => {
    const entry = schemeQuery.data?.entries.find((item) => item.id === entryId);
    if (!entry) return;
    setValue("curriculum_topic_id", entry.curriculum_topic_id, {
      shouldValidate: true,
    });
  };

  const toggleMethod = (value: string) => {
    const current = getValues("teaching_methods") ?? [];
    if (current.includes(value)) {
      setValue(
        "teaching_methods",
        current.filter((method) => method !== value),
        { shouldValidate: true }
      );
      return;
    }
    if (current.length >= MAX_METHODS) return;
    setValue("teaching_methods", [...current, value], {
      shouldValidate: true,
    });
  };

  const termError = term
    ? undefined
    : termsQuery.isError
      ? "Couldn't load this year's terms. Ask an administrator to set the current term."
      : termsQuery.isSuccess && termsQuery.data.length === 0
        ? "No terms are set up for this academic year yet. Ask an administrator to add them."
        : undefined;

  const handleDraft = form.handleSubmit(async (values) => {
    try {
      const plan = await generatePlan.mutateAsync(
        toGenerateLessonPlanPayload(values)
      );
      toast.success("Draft lesson plan created");
      router.push(`/teacher/lesson-planning/${plan.id}`);
    } catch {
      // lib/api already surfaced the error; stay here with the form intact.
    }
  });

  const usage = usageQuery.data;
  const aiUnavailable = Boolean(
    usage && (!usage.enabled || !usage.provider)
  );

  const content = teachingQuery.isPending ? (
    <section className="flex justify-center rounded-ml bg-white py-16">
      <Spinner size={60} />
    </section>
  ) : teachingQuery.isError ? (
    <section className="flex flex-col items-center gap-3 rounded-ml bg-white py-12">
      <Text scale="content" className="text-neutrals-700">
        Couldn&apos;t load your classes.
      </Text>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        loading={teachingQuery.isRefetching}
        onClick={() => teachingQuery.refetch()}
      >
        Retry
      </Button>
    </section>
  ) : !teachingQuery.data ? (
    <BlockedNotice message="There is no current academic year yet, so plans can't be dated. Ask an administrator to activate one." />
  ) : allocations.length === 0 ? (
    <BlockedNotice message="You don't have a class assigned for this term yet. A lesson plan is written against one of your teaching allocations." />
  ) : (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <FormProvider {...form}>
        <form
          onSubmit={handleDraft}
          className="flex min-w-0 flex-1 flex-col gap-4 rounded-ml bg-white p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="teaching_allocation_id"
              control={control}
              render={({ field }) => (
                <Select
                  name="teaching_allocation_id"
                  label="Class *"
                  options={allocationOptions}
                  searchable
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    handleAllocationChange();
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
                  label="Term *"
                  options={termOptions}
                  isLoading={termsQuery.isLoading}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={termsQuery.isLoading || termOptions.length === 0}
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
                isLoading={Boolean(versionId) && treeQuery.isPending}
                disabled={!versionId}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                  handleTopicChange(value);
                }}
              />
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="duration_minutes"
              label="Duration (min) *"
              inputMode="numeric"
              maxLength={3}
            />
            <DatePicker name="planned_date" label="Planned date" />
          </div>
          <p className="-mt-2 text-[12px] text-neutrals-700">
            5–600. Used exactly as given.
          </p>

          <Controller
            name="scheme_entry_id"
            control={control}
            render={({ field }) => (
              <Select
                name="scheme_entry_id"
                label="Scheme entry"
                options={entryOptions}
                searchable
                isLoading={Boolean(schemeId) && schemeQuery.isPending}
                disabled={!allocation?.scheme}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                  handleSchemeEntryChange(value);
                }}
              />
            )}
          />

          <div className="flex flex-col gap-2">
            <span className="text-[12px] leading-[1.3] font-medium text-neutrals-700">
              Preferred methods · optional
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(methodsQuery.data?.data ?? []).map((method) => {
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
              {methodsQuery.isPending && (
                <span className="text-[12px] text-neutrals-700">
                  Loading methods…
                </span>
              )}
            </div>
          </div>

          <TextArea
            name="guidance"
            label="Guidance for the AI · optional, up to 1,000 characters"
            maxLength={1000}
          />

          <div className="flex items-start gap-3 rounded-ml bg-sky-soft px-4 py-[14px]">
            <InfoCircle
              variant="Bulk"
              size={22}
              color="currentColor"
              className="shrink-0 text-sky"
            />
            <p className="min-w-0 flex-1 text-[14px] leading-[1.3] text-neutrals-900">
              Title and objectives aren&apos;t asked for: the AI picks
              objectives from the syllabus for this topic and writes the title.
              You can change everything afterwards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[14px] leading-[1.3] text-neutrals-400">
              Simulate outcome:
            </span>
            {SIMULATED_OUTCOMES.map((outcome) => (
              <button
                key={outcome}
                type="button"
                onClick={() => toast(`Simulated outcome: ${outcome}`)}
                className={pillButtonClass}
              >
                {outcome}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="submit"
              disabled={generatePlan.isPending || aiUnavailable}
              className={cn(
                pillButtonClass,
                "disabled:cursor-not-allowed disabled:opacity-60"
              )}
            >
              {generatePlan.isPending ? (
                <Spinner size={18} color="#2b2829" />
              ) : (
                <MagicStar variant="Bulk" size={18} />
              )}
              {generatePlan.isPending
                ? "Drafting lesson plan…"
                : "Draft lesson plan"}
            </button>
            <span className="text-[14px] leading-[1.3] text-neutrals-400">
              {aiUnavailable
                ? "AI drafting isn't available right now."
                : "Usually takes 10–30 seconds."}
            </span>
          </div>
        </form>

        <div className="flex w-full flex-col gap-2 lg:w-[340px] lg:shrink-0">
          <SideCard title="Your AI usage">
            {usageQuery.isPending ? (
              <div className="flex justify-center py-6">
                <Spinner size={28} />
              </div>
            ) : usageQuery.isError ? (
              <div className="flex flex-col items-start gap-2">
                <p className="text-[12px] leading-[1.3] text-neutrals-700">
                  Couldn&apos;t load AI usage.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={usageQuery.isRefetching}
                  onClick={() => usageQuery.refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : usage ? (
              <>
                {!usage.enabled && (
                  <p className="text-[12px] leading-[1.3] text-warning-300">
                    AI lesson planning isn&apos;t enabled for your school.
                  </p>
                )}

                <div className="flex flex-col gap-2">
                  <p className="text-[12px] leading-[1.3] text-neutrals-700">
                    School this month
                  </p>
                  <UsageProgress
                    value={usage.month.used}
                    max={usage.month.limit}
                  />
                  <p className="text-[12px] leading-[1.3] text-neutrals-700">
                    {usageLine(
                      usage.month,
                      formatResetDate(usage.month.resets_at)
                    )}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-[12px] leading-[1.3] text-neutrals-700">
                    You today
                  </p>
                  <UsageProgress
                    value={usage.today.used}
                    max={usage.today.limit}
                  />
                  <p className="text-[12px] leading-[1.3] text-neutrals-700">
                    {usageLine(usage.today, "midnight")}
                  </p>
                </div>

                <p className="text-[12px] leading-[1.3] text-neutrals-700">
                  {usage.provider
                    ? `Provider: ${usage.provider
                        .charAt(0)
                        .toUpperCase()}${usage.provider.slice(
                        1
                      )}. Failed drafts count; unavailable ones don't.`
                    : "No AI provider is configured."}
                </p>
              </>
            ) : null}
          </SideCard>

          <SideCard title="What the AI gets">
            <ul className="flex flex-col gap-1.5 text-[14px] leading-[1.3] text-neutrals-900">
              <li>• Subject, level, topic and its syllabus objectives</li>
              <li>• Duration, methods and your guidance</li>
              <li>• School context &amp; language (server setting)</li>
            </ul>
            <p className="text-[12px] leading-[1.3] text-neutrals-700">
              No student data is sent. Your guidance text isn&apos;t stored.
            </p>
          </SideCard>
        </div>
      </FormProvider>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <BackButton label="My Lesson Plan" url="/teacher/lesson-planning" />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Text
            as="h1"
            scale="feature"
            weight="accent"
            className="text-neutrals-900"
          >
            Draft a lesson plan with AI
          </Text>
          <Text scale="content" className="text-neutrals-700">
            Pick the class and topic, add any guidance, and the AI writes a
            first draft using the syllabus objectives. It&apos;s saved as a{" "}
            <span className="font-semibold">draft</span> for you to edit — it
            is never submitted automatically and always goes through review.
          </Text>
        </div>
        <span className="flex shrink-0 items-center rounded-[28px] bg-violet-soft px-[10px] py-[3px] text-[11px] leading-[1.3] font-medium text-violet">
          ADD-ON
        </span>
      </div>

      {content}
    </div>
  );
}
