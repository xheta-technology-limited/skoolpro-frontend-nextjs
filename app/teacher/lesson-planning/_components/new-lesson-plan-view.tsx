"use client";

import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Spinner } from "@/components/animations";
import BackButton from "@/components/common/back-button/back-button";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { useCreateLessonPlan } from "@/features/lesson-plans/api/create-lesson-plan";
import { useSchemeOfWork } from "@/features/lesson-plans/api/get-scheme-of-work";
import { useSyllabusTree } from "@/features/lesson-plans/api/get-syllabus-tree";
import { useListCurrentTerms } from "@/features/lesson-plans/api/list-current-terms";
import { useSubmitLessonPlan } from "@/features/lesson-plans/api/submit-lesson-plan";
import { useTeachingMethods } from "@/features/lesson-plans/api/get-teaching-methods";
import type { SelectOption } from "@/components/ui/form/select/select";
import {
  emptyLessonPlanForm,
  LessonPlanFormData,
  lessonPlanFormSchema,
} from "@/features/lesson-plans/schemas/lesson-plan-form-schema";
import type { AcademicTerm } from "@/features/lesson-plans/types/api/academic-term";
import type { CreateLessonPlanPayload } from "@/features/lesson-plans/types/api/lesson-plan";
import type {
  SyllabusTree,
  SyllabusTreeObjective,
  SyllabusTreeTopic,
} from "@/features/lesson-plans/types/api/syllabus-tree";
import { useProgressRouter } from "@/features/page-loader";
import { useGetMyTeaching } from "@/features/teaching/api/get-my-teaching";

import ActivitiesPanel from "./new-plan/activities-panel";
import ApproachPanel from "./new-plan/approach-panel";
import AssessmentPanel from "./new-plan/assessment-panel";
import BasicsPanel from "./new-plan/basics-panel";
import ObjectivesPanel from "./new-plan/objectives-panel";
import SideCards from "./new-plan/side-cards";
import LessonPlanStepper from "./new-plan/stepper";

/** A blank line becomes `null` so the API stores "not filled in". */
const optionalText = (value: string) => {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

/** The form's strings map back to the payload's numbers, ids and nulls. */
function toPayload(values: LessonPlanFormData): CreateLessonPlanPayload {
  const hasSchemeEntry = values.scheme_entry_id !== "";
  const weekNumber = values.week_number.trim();

  return {
    teaching_allocation_id: values.teaching_allocation_id,
    academic_term_id: values.academic_term_id,
    curriculum_topic_id: values.curriculum_topic_id,
    title: values.title.trim(),
    duration_minutes: Number(values.duration_minutes),
    scheme_entry_id: hasSchemeEntry ? values.scheme_entry_id : null,
    planned_date: values.planned_date ? values.planned_date.slice(0, 10) : null,
    // A scheme entry carries its own week, and the API reads the week from it.
    week_number:
      hasSchemeEntry || weekNumber === "" ? null : Number(weekNumber),
    teaching_methods: values.teaching_methods.length
      ? values.teaching_methods
      : null,
    teaching_resources: optionalText(values.teaching_resources),
    introduction: optionalText(values.introduction),
    activities: values.activities.length
      ? values.activities.map((activity) => ({
          title: activity.title.trim(),
          description: optionalText(activity.description),
          duration_minutes:
            activity.duration_minutes.trim() === ""
              ? null
              : Number(activity.duration_minutes),
        }))
      : null,
    assessment: optionalText(values.assessment),
    homework: optionalText(values.homework),
    objectives: values.objectives.length
      ? values.objectives.map((objective) =>
          objective.learning_objective_id
            ? { learning_objective_id: objective.learning_objective_id }
            : { custom_statement: objective.custom_statement.trim() }
        )
      : null,
  };
}

/**
 * The objectives a plan may use: the chosen topic's, plus its parent's when the
 * topic is a subtopic, plus every subtopic's when the topic is a parent. The API
 * rejects anything else with `objective_not_in_topic`.
 */
function objectivesForTopic(
  tree: SyllabusTree | undefined,
  topicId: string
): SyllabusTreeObjective[] {
  if (!tree || !topicId) return [];

  const found = new Map<string, SyllabusTreeObjective>();
  const collect = (topic: SyllabusTreeTopic) =>
    topic.objectives.forEach((objective) =>
      found.set(objective.id, objective)
    );

  for (const topic of tree.topics) {
    if (topic.id === topicId) {
      collect(topic);
      topic.subtopics.forEach(collect);
      break;
    }

    const subtopic = topic.subtopics.find((child) => child.id === topicId);
    if (subtopic) {
      collect(topic);
      collect(subtopic);
      break;
    }
  }

  return Array.from(found.values());
}

/** Today's date as `YYYY-MM-DD`, to compare against a term's date range. */
const todayISO = () => new Date().toISOString().slice(0, 10);

/**
 * Which term the picker starts on when `/me/teaching` has none. The backend
 * only names a term when today falls inside it, so between terms the default
 * is the one containing today, else the next upcoming one, else the term
 * flagged current, else the last one.
 */
function pickDefaultTerm(terms: AcademicTerm[]): AcademicTerm | undefined {
  if (terms.length === 0) return undefined;

  const today = todayISO();
  const sorted = [...terms].sort((a, b) =>
    a.starts_on.localeCompare(b.starts_on)
  );
  const day = (value: string) => value.slice(0, 10);

  return (
    sorted.find((term) => day(term.starts_on) <= today && today <= day(term.ends_on)) ??
    sorted.find((term) => day(term.starts_on) > today) ??
    sorted.find((term) => term.status === "current") ??
    sorted[sorted.length - 1]
  );
}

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

/** New Lesson Plan: the manual editor, saved as a draft. */
export default function NewLessonPlanView() {
  const router = useProgressRouter();
  const teachingQuery = useGetMyTeaching();
  const teachingMethodsQuery = useTeachingMethods();
  const createPlan = useCreateLessonPlan();
  const submitPlan = useSubmitLessonPlan();
  const [pendingMode, setPendingMode] = useState<"draft" | "submit" | null>(
    null
  );

  const form = useForm<LessonPlanFormData>({
    resolver: zodResolver(lessonPlanFormSchema),
    defaultValues: emptyLessonPlanForm,
    mode: "onTouched",
  });

  const { control, setValue, getValues } = form;

  const allocationId = useWatch({ control, name: "teaching_allocation_id" });
  const topicId = useWatch({ control, name: "curriculum_topic_id" });

  const term = teachingQuery.data?.academic_term ?? null;
  const academicYear = teachingQuery.data?.academic_year ?? null;
  const allocations = teachingQuery.data?.allocations ?? [];
  const allocation = allocations.find((item) => item.id === allocationId);
  const versionId = allocation?.syllabus_version_id || undefined;
  const schemeId = allocation?.scheme?.id;

  const treeQuery = useSyllabusTree(versionId);
  const schemeQuery = useSchemeOfWork(schemeId);

  // `/me/teaching` leaves the term empty when today falls between terms (a
  // break, say). Only then is it worth fetching the year's terms to pick from;
  // with no current year there is nothing to fetch.
  const termsQuery = useListCurrentTerms({
    enabled:
      teachingQuery.isSuccess &&
      Boolean(teachingQuery.data?.academic_year) &&
      !term,
  });

  const termOptions = useMemo<SelectOption[]>(() => {
    if (term) {
      return [
        {
          value: term.id,
          label: academicYear
            ? `${term.name} · ${academicYear.name}`
            : term.name,
        },
      ];
    }

    return (termsQuery.data ?? []).map((item) => ({
      value: item.id,
      label: item.name,
    }));
  }, [term, academicYear, termsQuery.data]);

  const defaultTermId = term?.id ?? pickDefaultTerm(termsQuery.data ?? [])?.id;

  // Fill the term once; a choice the teacher makes is left alone.
  useEffect(() => {
    if (defaultTermId && !getValues("academic_term_id")) {
      setValue("academic_term_id", defaultTermId);
    }
  }, [defaultTermId, getValues, setValue]);

  const topicOptions = useMemo(() => {
    const tree = treeQuery.data;
    if (!tree) return [];

    return tree.topics.flatMap((topic) => [
      {
        value: topic.id,
        label: topic.code ? `${topic.code} · ${topic.title}` : topic.title,
      },
      ...topic.subtopics.map((subtopic) => ({
        value: subtopic.id,
        label: `— ${subtopic.title}`,
      })),
    ]);
  }, [treeQuery.data]);

  const entryOptions = useMemo(() => {
    const entries = schemeQuery.data?.entries ?? [];
    return entries.map((entry) => ({
      value: entry.id,
      label: `Week ${entry.week_number} · ${entry.topic.title}`,
    }));
  }, [schemeQuery.data]);

  const allowedObjectives = useMemo(
    () => objectivesForTopic(treeQuery.data, topicId),
    [treeQuery.data, topicId]
  );

  const handleAllocationChange = () => {
    setValue("curriculum_topic_id", "");
    setValue("scheme_entry_id", "");
    setValue("objectives", []);
  };

  const handleTopicChange = (nextTopicId: string) => {
    setValue("objectives", []);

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
    setValue("week_number", String(entry.week_number));
    setValue("objectives", []);
  };

  const onSubmit = async (values: LessonPlanFormData, mode: "draft" | "submit") => {
    setPendingMode(mode);

    try {
      const plan = await createPlan.mutateAsync(toPayload(values));
      if (mode === "submit") await submitPlan.mutateAsync(plan.id);

      toast.success(
        mode === "submit" ? "Lesson plan sent for review" : "Draft saved"
      );
      router.push("/teacher/lesson-planning");
    } catch {
      // lib/api already surfaced the error; staying here keeps the form intact.
    } finally {
      setPendingMode(null);
    }
  };

  const saveDraft = form.handleSubmit((values) => onSubmit(values, "draft"));
  const submitForReview = form.handleSubmit((values) =>
    onSubmit(values, "submit")
  );

  const isSaving = pendingMode !== null;
  const canPlan =
    Boolean(teachingQuery.data) &&
    termOptions.length > 0 &&
    allocations.length > 0;

  return (
    <FormProvider {...form}>
      <div className="flex flex-col gap-6">
        <BackButton label="My Lesson Plan" url="/teacher/lesson-planning" />

        <div className="flex flex-col gap-1">
          <Text
            as="h1"
            scale="feature"
            weight="accent"
            className="text-neutrals-900"
          >
            New Lesson Plan
          </Text>
          <Text scale="content" className="text-neutrals-700">
            Choose the class and topic, then write the plan. It&apos;s saved as a
            draft, and nobody sees it until you submit it for review.
          </Text>
        </div>

        <LessonPlanStepper />

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={saveDraft}
            loading={pendingMode === "draft"}
            disabled={isSaving || !canPlan}
          >
            Save draft
          </Button>
          <Button
            type="button"
            onClick={submitForReview}
            loading={pendingMode === "submit"}
            disabled={isSaving || !canPlan}
          >
            Submit for review
          </Button>
        </div>

        {teachingQuery.isPending || termsQuery.isLoading ? (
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
        ) : termOptions.length === 0 ? (
          termsQuery.isError ? (
            <section className="flex flex-col items-center gap-3 rounded-ml bg-white py-12">
              <Text scale="content" className="text-neutrals-700">
                Couldn&apos;t load your school&apos;s terms.
              </Text>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={termsQuery.isFetching}
                onClick={() => termsQuery.refetch()}
              >
                Retry
              </Button>
            </section>
          ) : (
            <BlockedNotice message="Your school's academic year has no terms yet, so a plan can't be dated. Ask an administrator to add them." />
          )
        ) : (
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <BasicsPanel
                allocations={allocations}
                termOptions={termOptions}
                isTermLoading={termsQuery.isLoading}
                topicOptions={topicOptions}
                hasSyllabus={Boolean(versionId)}
                isSyllabusPending={Boolean(versionId) && treeQuery.isPending}
                entryOptions={entryOptions}
                onAllocationChange={handleAllocationChange}
                onTopicChange={handleTopicChange}
                onSchemeEntryChange={handleSchemeEntryChange}
              />
              <ObjectivesPanel
                allowedObjectives={allowedObjectives}
                hasTopic={Boolean(topicId)}
              />
              <ApproachPanel
                methods={teachingMethodsQuery.data?.data ?? []}
              />
              <ActivitiesPanel />
              <AssessmentPanel />
            </div>

            <div className="w-full lg:w-[340px] lg:shrink-0">
              <SideCards />
            </div>
          </div>
        )}
      </div>
    </FormProvider>
  );
}
