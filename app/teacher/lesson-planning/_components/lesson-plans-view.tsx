"use client";

import { useMemo, useState } from "react";
import { AddSquare, Edit } from "iconsax-reactjs";
import { toast } from "sonner";

import { Spinner } from "@/components/animations";
import { DeleteModal, MiniSelector, Pagination } from "@/components/common";
import HeaderPlusCTA from "@/components/common/header-plus-cta/header-plus-cta";
import {
  RecordTableEmpty,
  RecordTableFrame,
  RecordTableHeader,
  RecordTableRow,
} from "@/components/common/record-table-section/record-table-frame";
import TabsNav from "@/components/common/tabs/tabs-nav";
import { Button } from "@/components/ui/custom-button";
import { useDeleteLessonPlan } from "@/features/lesson-plans/api/delete-lesson-plan";
import { useExportLessonPlanPdf } from "@/features/lesson-plans/api/export-lesson-plan-pdf";
import { useListLessonPlans } from "@/features/lesson-plans/api/list-lesson-plans";
import { useTeachingMethods } from "@/features/lesson-plans/api/get-teaching-methods";
import type {
  LessonPlanListItem,
  LessonPlanStatus,
} from "@/features/lesson-plans/types/api/lesson-plan";
import { useProgressRouter } from "@/features/page-loader";
import { useGetMyTeaching } from "@/features/teaching/api/get-my-teaching";
import { cn } from "@/lib/utils";

import LessonPlanActionsMenu from "./lesson-plan-actions-menu";
import { ROW_ACTIONS, STATUS_CLASSES, STATUS_FILTERS } from "./lesson-plan-status";

const ALL = "all";

const COLUMNS = ["Lesson", "Duration", "Class", "Week", "Status", "Action"];

/** Lesson / Duration / Class / Week / Status / a fixed track for the action. */
const GRID_TEMPLATE = "minmax(0,1fr) 120px 100px 100px 220px 130px";

const WEEK_OPTIONS = [
  { value: ALL, label: "All weeks" },
  ...Array.from({ length: 52 }, (_, index) => ({
    value: String(index + 1),
    label: `Week ${index + 1}`,
  })),
];

const STATUS_OPTIONS = [
  { value: ALL, label: "All statuses" },
  ...STATUS_FILTERS,
];

type Tab = "mine" | "shared";

/** One row's action pill: Edit and Fix carry a pencil, View stays text-only. */
function RowAction({
  plan,
  onOpen,
}: {
  plan: LessonPlanListItem;
  onOpen: () => void;
}) {
  const action = ROW_ACTIONS[plan.status];

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-fit cursor-pointer items-center gap-1 rounded-[12px] border border-grays-borders px-2 py-1.5 text-[12px] text-neutrals-700 transition-colors hover:bg-primary-bg"
    >
      {action.canEdit && <Edit variant="Bulk" size={12} />}
      {action.label}
    </button>
  );
}

/** Lesson planning tab: the caller's plans and the ones shared with them. */
export default function LessonPlansView() {
  const [tab, setTab] = useState<Tab>("mine");
  const [status, setStatus] = useState(ALL);
  const [classSectionId, setClassSectionId] = useState(ALL);
  const [week, setWeek] = useState(ALL);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<LessonPlanListItem | null>(
    null
  );
  const router = useProgressRouter();

  const deletePlan = useDeleteLessonPlan();
  const exportPlan = useExportLessonPlanPdf();
  const methodsQuery = useTeachingMethods();

  const mine = tab === "mine";
  const aiEnabled = methodsQuery.data?.meta.ai_generation_enabled === true;

  const plansQuery = useListLessonPlans({
    mine,
    status: status === ALL ? undefined : (status as LessonPlanStatus),
    class_section_id: classSectionId === ALL ? undefined : classSectionId,
    week: week === ALL ? undefined : Number(week),
    page,
    per_page: 50,
  });

  // Any change to the result set returns to its first page.
  const selectTab = (next: Tab) => {
    setTab(next);
    setPage(1);
  };
  const selectStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };
  const selectClassSection = (value: string) => {
    setClassSectionId(value);
    setPage(1);
  };
  const selectWeek = (value: string) => {
    setWeek(value);
    setPage(1);
  };

  // The counts sit on the tabs, so they ignore the filters and ask for one row
  // each to keep the payload small.
  const mineCountQuery = useListLessonPlans({ mine: true, per_page: 1 });
  const sharedCountQuery = useListLessonPlans({ mine: false, per_page: 1 });

  const teachingQuery = useGetMyTeaching();

  const plans = plansQuery.data?.data ?? [];
  const meta = plansQuery.data?.meta;
  const isFiltered = status !== ALL || classSectionId !== ALL || week !== ALL;

  const handleExport = (plan: LessonPlanListItem) => {
    exportPlan.mutate(
      { planId: plan.id, title: plan.title },
      { onSuccess: () => toast.success("Lesson plan exported") }
    );
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deletePlan.mutateAsync(deleteTarget.id);
      toast.success("Lesson plan deleted");
      setDeleteTarget(null);
    } catch {
      // lib/api already surfaced the error; keep the confirmation open.
    }
  };

  const classOptions = useMemo(() => {
    const seen = new Map<string, string>();

    (teachingQuery.data?.allocations ?? []).forEach((allocation) =>
      seen.set(allocation.class_section.id, allocation.class_section.name)
    );

    return [
      { value: ALL, label: "All classes" },
      ...Array.from(seen, ([value, label]) => ({ value, label })),
    ];
  }, [teachingQuery.data]);

  return (
    <>
      <HeaderPlusCTA
        header="Lesson plans"
        actionsClassName="gap-6"
      >
        {aiEnabled && (
          <Button
            type="button"
            variant="secondary"
            leftIcon={<AddSquare variant="Bulk" size={20} />}
            onClick={() => router.push("/teacher/lesson-planning/new/ai")}
          >
            Draft with AI
          </Button>
        )}
        <Button
          type="button"
          leftIcon={<AddSquare variant="Bulk" size={20} />}
          onClick={() => router.push("/teacher/lesson-planning/new")}
        >
          Create Lesson Plan
        </Button>
      </HeaderPlusCTA>

      <div className="mt-6 flex w-full flex-col gap-8 rounded-2xl bg-white p-6">
        <TabsNav
          tabs={[
            { label: "Mine", href: "mine", count: mineCountQuery.data?.meta.total },
            {
              label: "Shared",
              href: "shared",
              count: sharedCountQuery.data?.meta.total,
            },
          ]}
          activeHref={tab}
          onSelect={(href) => selectTab(href === "shared" ? "shared" : "mine")}
        />

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <MiniSelector
              items={STATUS_OPTIONS}
              defaultValue={ALL}
              onValueChange={(value) =>
                selectStatus(typeof value === "string" ? value : ALL)
              }
            />
            <MiniSelector
              items={classOptions}
              defaultValue={ALL}
              onValueChange={(value) =>
                selectClassSection(typeof value === "string" ? value : ALL)
              }
            />
            <MiniSelector
              items={WEEK_OPTIONS}
              defaultValue={ALL}
              onValueChange={(value) =>
                selectWeek(typeof value === "string" ? value : ALL)
              }
            />
          </div>

          <RecordTableFrame>
            <RecordTableHeader
              columns={COLUMNS}
              gridTemplate={GRID_TEMPLATE}
            />

            {plansQuery.isError ? (
              <RecordTableEmpty className="flex-col justify-center gap-3 py-10 text-center">
                <span className="text-[0.875rem] text-neutrals-700">
                  Couldn&apos;t load these lesson plans.
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={plansQuery.isRefetching}
                  onClick={() => plansQuery.refetch()}
                >
                  Retry
                </Button>
              </RecordTableEmpty>
            ) : plansQuery.isPending ? (
              <RecordTableEmpty className="justify-center py-10">
                <Spinner size={48} />
              </RecordTableEmpty>
            ) : plans.length === 0 ? (
              <RecordTableEmpty className="justify-center py-10 text-center">
                <span className="text-[0.875rem] text-neutrals-700">
                  {isFiltered
                    ? "No lesson plans match your filters."
                    : tab === "mine"
                    ? "You haven't created a lesson plan yet."
                    : "Nothing has been shared with you yet."}
                </span>
              </RecordTableEmpty>
            ) : (
              plans.map((plan, index) => (
                <RecordTableRow
                  key={plan.id}
                  gridTemplate={GRID_TEMPLATE}
                  isLast={index === plans.length - 1}
                >
                  <span className="min-w-0 truncate pr-2 text-[14px] text-neutrals-900">
                    {plan.title}
                  </span>
                  <span className="min-w-0 truncate pr-2 text-[14px] text-neutrals-900">
                    {plan.duration_minutes} min
                  </span>
                  <span className="min-w-0 truncate pr-2 text-[14px] text-neutrals-900">
                    {plan.class_section.name}
                  </span>
                  <span className="min-w-0 truncate pr-2 text-[14px] text-neutrals-900">
                    {plan.week_number ?? "-"}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 truncate pr-2 text-[14px]",
                      STATUS_CLASSES[plan.status]
                    )}
                  >
                    {plan.status_label}
                  </span>
                  <div className="flex items-center gap-1">
                    <RowAction
                      plan={plan}
                      onOpen={() =>
                        router.push(`/teacher/lesson-planning/${plan.id}`)
                      }
                    />
                    <LessonPlanActionsMenu
                      label={plan.title}
                      canDelete={mine && ROW_ACTIONS[plan.status].canEdit}
                      deleteDisabledReason={
                        mine
                          ? "Only draft or returned lesson plans can be deleted."
                          : "Only your own lesson plans can be deleted."
                      }
                      exporting={
                        exportPlan.isPending &&
                        exportPlan.variables?.planId === plan.id
                      }
                      deleting={
                        deletePlan.isPending &&
                        deletePlan.variables === plan.id
                      }
                      onExport={() => handleExport(plan)}
                      onDelete={() => setDeleteTarget(plan)}
                    />
                  </div>
                </RecordTableRow>
              ))
            )}
          </RecordTableFrame>

          {!plansQuery.isError && (meta?.total ?? 0) > 0 && (
            <Pagination
              currentPage={meta?.current_page ?? page}
              totalItems={meta?.total ?? 0}
              pageSize={meta?.per_page ?? 50}
              onPageChange={setPage}
            />
          )}
        </div>
      </div>

      <DeleteModal
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deletePlan.isPending) setDeleteTarget(null);
        }}
        title="Delete lesson plan?"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.title}"? This can't be undone.`
            : ""
        }
        loading={deletePlan.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
