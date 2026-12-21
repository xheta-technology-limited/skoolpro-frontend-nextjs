"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { FormProvider, useWatch, type UseFormReturn } from "react-hook-form";

import { Spinner } from "@/components/animations";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import type { SelectOption } from "@/components/ui/form/select/select";
import { useSchemeOfWork } from "@/features/lesson-plans/api/get-scheme-of-work";
import { useSyllabusTree } from "@/features/lesson-plans/api/get-syllabus-tree";
import { useTeachingMethods } from "@/features/lesson-plans/api/get-teaching-methods";
import { useListCurrentTerms } from "@/features/lesson-plans/api/list-current-terms";
import type { LessonPlanFormData } from "@/features/lesson-plans/schemas/lesson-plan-form-schema";
import type {
  LessonPlanDetail,
  LessonPlanStatus,
} from "@/features/lesson-plans/types/api/lesson-plan";
import type {
  SyllabusTree,
  SyllabusTreeTopic,
} from "@/features/lesson-plans/types/api/syllabus-tree";
import { useGetMyTeaching } from "@/features/teaching/api/get-my-teaching";
import type { MyTeachingAllocation } from "@/features/teaching/types/api/my-teaching";
import type { LearningResource } from "@/features/learning-resources/types/api/learning-resource";

import ActivitiesPanel from "./new-plan/activities-panel";
import ApproachPanel from "./new-plan/approach-panel";
import AssessmentPanel from "./new-plan/assessment-panel";
import BasicsPanel from "./new-plan/basics-panel";
import ObjectivesPanel, {
  type ObjectiveOption,
} from "./new-plan/objectives-panel";
import SideCards from "./new-plan/side-cards";
import PlanPageHeader from "./plan-page-header";
import ReturnedPlanNote from "./returned-plan-note";
import { pickDefaultTerm } from "./lesson-plan-terms";

const EMPTY_ALLOCATIONS: MyTeachingAllocation[] = [];

/**
 * The objectives a plan may use: the chosen topic's, plus its parent's when the
 * topic is a subtopic, plus every subtopic's when the topic is a parent. The API
 * rejects anything else with `objective_not_in_topic`.
 *
 * Each option carries the reference line the panel shows under the statement:
 * the objective's topic code and standard code, or the parent topic's name.
 */
function objectivesForTopic(
  tree: SyllabusTree | undefined,
  topicId: string
): ObjectiveOption[] {
  if (!tree || !topicId) return [];

  const found = new Map<string, ObjectiveOption>();
  const collect = (topic: SyllabusTreeTopic, isParent: boolean) => {
    for (const objective of topic.objectives) {
      let reference: string | null;
      if (isParent) {
        reference = `${[topic.code, topic.title]
          .filter(Boolean)
          .join(" ")} (parent)`;
      } else {
        const code = [topic.code, objective.standard_code]
          .filter(Boolean)
          .join(" · ");
        reference = code || null;
      }
      found.set(objective.id, { ...objective, reference });
    }
  };

  for (const topic of tree.topics) {
    if (topic.id === topicId) {
      collect(topic, false);
      topic.subtopics.forEach((subtopic) => collect(subtopic, false));
      break;
    }

    const subtopic = topic.subtopics.find((child) => child.id === topicId);
    if (subtopic) {
      collect(subtopic, false);
      collect(topic, true);
      break;
    }
  }

  return Array.from(found.values());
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

type LessonPlanEditorProps = {
  form: UseFormReturn<LessonPlanFormData>;
  heading: string;
  description: string;
  /** Omit while a new plan's status is still unknown. */
  status?: LessonPlanStatus;
  /** Existing plans keep their class, subject and term. */
  lockPlacement?: boolean;
  readOnly?: boolean;
  /** A parent save is in flight; resource edits wait for it. */
  saving?: boolean;
  /**
   * Existing plan: supplies fallbacks when the viewer's teaching context
   * doesn't include the saved allocation, term or topic (e.g. a shared plan).
   */
  plan?: LessonPlanDetail;
  /** New plans stage uploaded resources until their draft is created. */
  pendingResources?: LearningResource[];
  onPendingResourcesChange?: (resources: LearningResource[]) => void;
  actions?: (state: { canPlan: boolean }) => ReactNode;
};

/** Shared editor layout for a new plan and for an existing plan. */
export default function LessonPlanEditor({
  form,
  heading,
  description,
  status = "draft",
  lockPlacement = false,
  readOnly = false,
  saving = false,
  plan,
  pendingResources,
  onPendingResourcesChange,
  actions,
}: LessonPlanEditorProps) {
  const teachingQuery = useGetMyTeaching();
  const methodsQuery = useTeachingMethods();
  const termsQuery = useListCurrentTerms();

  const { control, setValue, getValues } = form;

  const allocationId = useWatch({ control, name: "teaching_allocation_id" });
  const topicId = useWatch({ control, name: "curriculum_topic_id" });

  const term = teachingQuery.data?.academic_term ?? null;
  const academicYear = teachingQuery.data?.academic_year ?? null;
  const allocations =
    teachingQuery.data?.allocations ?? EMPTY_ALLOCATIONS;
  const allocation = allocations.find((item) => item.id === allocationId);
  // An existing plan is pinned to the syllabus version it was written against.
  const versionId =
    plan?.syllabus_version_id || allocation?.syllabus_version_id || undefined;
  const schemeId = allocation?.scheme?.id;

  const treeQuery = useSyllabusTree(versionId);
  const schemeQuery = useSchemeOfWork(schemeId);

  const allocationOptions = useMemo<SelectOption[]>(() => {
    const options = allocations.map((item) => ({
      value: item.id,
      label: `${item.subject.name} · ${item.class_section.name}`,
    }));

    if (
      plan &&
      !options.some((option) => option.value === plan.teaching_allocation_id)
    ) {
      options.push({
        value: plan.teaching_allocation_id,
        label: `${plan.subject.name} · ${plan.class_section.name}`,
      });
    }

    return options;
  }, [allocations, plan]);

  // The year's terms fill the Term picker; `/me/teaching` only names one when
  // today falls inside it, so the picker also allows planning for a future one.
  const termOptions = useMemo<SelectOption[]>(() => {
    const terms = termsQuery.data ?? [];
    let options: SelectOption[] =
      terms.length > 0
        ? terms.map((item) => ({ value: item.id, label: item.name }))
        : term
          ? [
              {
                value: term.id,
                label: academicYear
                  ? `${term.name} · ${academicYear.name}`
                  : term.name,
              },
            ]
          : [];

    // A shared plan may belong to a year or term the current list omits; keep
    // its saved term visible in the locked picker.
    if (
      plan &&
      !termsQuery.isPending &&
      !options.some((option) => option.value === plan.academic_term_id)
    ) {
      options = [
        ...options,
        { value: plan.academic_term_id, label: "Saved term" },
      ];
    }

    return options;
  }, [academicYear, plan, term, termsQuery.data, termsQuery.isPending]);

  const defaultTermId = term?.id ?? pickDefaultTerm(termsQuery.data ?? [])?.id;

  // Fill the term once; a choice the teacher makes is left alone.
  useEffect(() => {
    if (!plan && defaultTermId && !getValues("academic_term_id")) {
      setValue("academic_term_id", defaultTermId);
    }
  }, [defaultTermId, getValues, plan, setValue]);

  const topicOptions = useMemo<SelectOption[]>(() => {
    const tree = treeQuery.data;
    const options: SelectOption[] = tree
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

    if (
      plan?.topic &&
      !options.some((option) => option.value === plan.curriculum_topic_id)
    ) {
      options.push({
        value: plan.curriculum_topic_id,
        label: plan.topic.is_subtopic
          ? `— ${plan.topic.title}`
          : plan.topic.title,
      });
    }

    return options;
  }, [plan, treeQuery.data]);

  const entryOptions = useMemo<SelectOption[]>(() => {
    const scheme = schemeQuery.data;
    // A plan is pinned to its syllabus version; entries from another version
    // don't line up with the topics this plan can use.
    const entries =
      scheme && scheme.syllabus_version_id === versionId ? scheme.entries : [];
    const options: SelectOption[] = entries.map((entry) => ({
      value: entry.id,
      label: `Week ${entry.week_number} · ${entry.topic.title}`,
    }));

    if (
      plan?.scheme_entry_id &&
      !options.some((option) => option.value === plan.scheme_entry_id)
    ) {
      options.push({
        value: plan.scheme_entry_id,
        label:
          plan.week_number === null
            ? "Linked scheme entry"
            : `Week ${plan.week_number}${
                plan.topic ? ` · ${plan.topic.title}` : ""
              }`,
      });
    }

    if (options.length > 0) {
      options.unshift({ value: "", label: "No scheme entry" });
    }

    return options;
  }, [plan, schemeQuery.data, versionId]);

  const allowedObjectives = useMemo(
    () => objectivesForTopic(treeQuery.data, topicId),
    [treeQuery.data, topicId]
  );

  const handleAllocationChange = (previousId: string, nextId: string) => {
    // Picking the same option again must not wipe the topic the plan already
    // has.
    if (previousId === nextId) return;

    setValue("curriculum_topic_id", "");
    setValue("scheme_entry_id", "");
    setValue("objectives", []);
  };

  const handleTopicChange = (previousTopicId: string, nextTopicId: string) => {
    if (previousTopicId === nextTopicId) return;

    setValue("objectives", []);

    const currentEntry = getValues("scheme_entry_id");
    if (!currentEntry) return;

    const entry = schemeQuery.data?.entries.find(
      (item) => item.id === currentEntry
    );
    if (entry) {
      if (entry.curriculum_topic_id !== nextTopicId) {
        setValue("scheme_entry_id", "");
      }
      return;
    }

    // A saved entry may be missing from the fetched scheme; fall back to the
    // topic the plan was saved against so a stale link can't outlive the change.
    if (
      plan?.scheme_entry_id === currentEntry &&
      plan.curriculum_topic_id !== nextTopicId
    ) {
      setValue("scheme_entry_id", "");
    }
  };

  const handleSchemeEntryChange = (entryId: string) => {
    // Clearing the link keeps the topic, week and objectives the plan already
    // has.
    if (!entryId) return;

    const entry = schemeQuery.data?.entries.find((item) => item.id === entryId);
    if (!entry) return;

    const previousTopicId = getValues("curriculum_topic_id");
    setValue("curriculum_topic_id", entry.curriculum_topic_id, {
      shouldValidate: true,
    });
    setValue("week_number", String(entry.week_number));
    // Objectives stay valid when the new entry is on the same topic.
    if (entry.curriculum_topic_id !== previousTopicId) {
      setValue("objectives", []);
    }
  };

  const canPlan =
    Boolean(plan) || (Boolean(teachingQuery.data) && allocations.length > 0);
  const termError = plan
    ? undefined
    : term
      ? undefined
      : termsQuery.isError
        ? "Couldn't load this year's terms. Ask an administrator to set the current term."
        : termsQuery.isSuccess && termsQuery.data.length === 0
          ? "No terms are set up for this academic year yet. Ask an administrator to add them."
          : undefined;

  const resourceScope = plan
    ? {
        subject: plan.subject.name,
        classSection: plan.class_section.name,
        subjectId: plan.subject.id,
        classSectionId: plan.class_section.id,
        subjectLevelAssignmentId:
          allocation?.subject_level_assignment_id ??
          plan.resources.find(
            (resource) => resource.subject_level_assignment_id
          )?.subject_level_assignment_id,
      }
    : allocation
      ? {
          subject: allocation.subject.name,
          classSection: allocation.class_section.name,
          subjectId: allocation.subject.id,
          classSectionId: allocation.class_section.id,
          subjectLevelAssignmentId: allocation.subject_level_assignment_id,
        }
      : null;

  const editor = (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <BasicsPanel
          allocationOptions={allocationOptions}
          termOptions={termOptions}
          isTermLoading={termsQuery.isLoading}
          termError={termError}
          topicOptions={topicOptions}
          hasSyllabus={Boolean(versionId)}
          isSyllabusPending={Boolean(versionId) && treeQuery.isPending}
          entryOptions={entryOptions}
          lockPlacement={lockPlacement}
          readOnly={readOnly}
          onAllocationChange={handleAllocationChange}
          onTopicChange={handleTopicChange}
          onSchemeEntryChange={handleSchemeEntryChange}
        />
        <ObjectivesPanel
          allowedObjectives={allowedObjectives}
          savedObjectives={plan?.objectives}
          hasTopic={Boolean(topicId)}
          isLoading={Boolean(versionId) && treeQuery.isPending}
          readOnly={readOnly}
        />
        <ApproachPanel
          methods={methodsQuery.data?.data ?? []}
          readOnly={readOnly}
        />
        <ActivitiesPanel readOnly={readOnly} />
        <AssessmentPanel readOnly={readOnly} />
      </div>

      <div className="w-full lg:w-[340px] lg:shrink-0">
        <SideCards
          plan={plan}
          readOnly={readOnly}
          saving={saving}
          resourceScope={resourceScope}
          pendingResources={pendingResources}
          onPendingResourcesChange={onPendingResourcesChange}
        />
      </div>
    </div>
  );

  return (
    <FormProvider {...form}>
      <div className="flex flex-col gap-6">
        <PlanPageHeader
          heading={heading}
          description={description}
          status={status}
          actions={actions?.({ canPlan })}
        />

        {plan?.status === "returned" && <ReturnedPlanNote plan={plan} />}

        {plan ? (
          editor
        ) : teachingQuery.isPending ? (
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
          editor
        )}
      </div>
    </FormProvider>
  );
}
