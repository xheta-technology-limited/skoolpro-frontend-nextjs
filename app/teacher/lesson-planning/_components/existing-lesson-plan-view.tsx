"use client";

import { Suspense, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Spinner } from "@/components/animations";
import { DeleteModal } from "@/components/common";
import BackButton from "@/components/common/back-button/back-button";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { useDeleteLessonPlan } from "@/features/lesson-plans/api/delete-lesson-plan";
import { useExportLessonPlanPdf } from "@/features/lesson-plans/api/export-lesson-plan-pdf";
import { useGetLessonPlan } from "@/features/lesson-plans/api/get-lesson-plan";
import { useSubmitLessonPlan } from "@/features/lesson-plans/api/submit-lesson-plan";
import { useUpdateLessonPlan } from "@/features/lesson-plans/api/update-lesson-plan";
import {
  LessonPlanFormData,
  lessonPlanFormSchema,
} from "@/features/lesson-plans/schemas/lesson-plan-form-schema";
import type {
  LessonPlanDetail,
  LessonPlanStatus,
} from "@/features/lesson-plans/types/api/lesson-plan";
import { useProgressRouter } from "@/features/page-loader";

import LessonPlanActionsMenu from "./lesson-plan-actions-menu";
import LessonPlanEditor from "./lesson-plan-editor";
import {
  lessonPlanDetailToFormValues,
  toUpdateLessonPlanPayload,
} from "./lesson-plan-mappers";
import { ROW_ACTIONS } from "./lesson-plan-status";

/** Fixed timestamp for the local-only returned preview review row. */
const PREVIEW_RETURNED_AT = new Date().toISOString();

const STATUS_DESCRIPTIONS: Record<LessonPlanStatus, string> = {
  draft:
    "Update the class details and lesson content, then save your changes or submit for review.",
  returned:
    "Make the requested changes, then save them or submit the plan for review again.",
  submitted:
    "This lesson plan is waiting for review by your HOD and can't be edited until it comes back.",
  awaiting_principal:
    "This lesson plan has been approved by your HOD and is waiting for principal approval.",
  published: "This lesson plan is published and ready to teach.",
};

/** One fetched plan: editable while draft or returned, read-only afterwards. */
function ExistingLessonPlanEditor({ plan }: { plan: LessonPlanDetail }) {
  const router = useProgressRouter();
  const updatePlan = useUpdateLessonPlan();
  const submitPlan = useSubmitLessonPlan();
  const deletePlan = useDeleteLessonPlan();
  const exportPlan = useExportLessonPlanPdf();
  const [pendingMode, setPendingMode] = useState<"save" | "submit" | null>(
    null
  );
  const [deleteOpen, setDeleteOpen] = useState(false);

  const canEdit = ROW_ACTIONS[plan.status].canEdit;
  const canDelete = plan.status === "draft" || plan.status === "returned";

  const form = useForm<LessonPlanFormData>({
    resolver: zodResolver(lessonPlanFormSchema),
    defaultValues: lessonPlanDetailToFormValues(plan),
    mode: "onTouched",
  });

  const onSubmit = async (
    values: LessonPlanFormData,
    mode: "save" | "submit"
  ) => {
    setPendingMode(mode);

    try {
      const updated = await updatePlan.mutateAsync({
        planId: plan.id,
        data: toUpdateLessonPlanPayload(values, plan.lock_version),
      });
      form.reset(lessonPlanDetailToFormValues(updated));
      if (mode === "submit") await submitPlan.mutateAsync(plan.id);

      toast.success(
        mode === "submit" ? "Lesson plan sent for review" : "Changes saved"
      );
      router.push("/teacher/lesson-planning");
    } catch {
      // lib/api already surfaced the error; staying here keeps the form intact.
    } finally {
      setPendingMode(null);
    }
  };

  const saveChanges = form.handleSubmit((values) => onSubmit(values, "save"));
  const submitForReview = form.handleSubmit((values) =>
    onSubmit(values, "submit")
  );

  const isSaving = pendingMode !== null;

  const handleExport = () => {
    exportPlan.mutate(
      { planId: plan.id, title: plan.title },
      { onSuccess: () => toast.success("Lesson plan exported") }
    );
  };

  const handleDelete = async () => {
    try {
      await deletePlan.mutateAsync(plan.id);
      toast.success("Lesson plan deleted");
      setDeleteOpen(false);
      router.push("/teacher/lesson-planning");
    } catch {
      // lib/api already surfaced the error; keep the plan open.
    }
  };

  return (
    <>
      <LessonPlanEditor
        form={form}
        heading={canEdit ? "Edit Lesson Plan" : "Lesson Plan"}
        description={STATUS_DESCRIPTIONS[plan.status]}
        status={plan.status}
        lockPlacement
        readOnly={!canEdit}
        plan={plan}
        actions={() => (
          <div className="flex flex-wrap items-center justify-end gap-2">
            {canEdit && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={saveChanges}
                  loading={pendingMode === "save"}
                  disabled={isSaving}
                >
                  Save changes
                </Button>
                <Button
                  type="button"
                  onClick={submitForReview}
                  loading={pendingMode === "submit"}
                  disabled={isSaving}
                >
                  Submit for review
                </Button>
              </>
            )}
            <LessonPlanActionsMenu
              label={plan.title}
              canDelete={canDelete}
              deleteDisabledReason="Only draft or returned lesson plans can be deleted."
              exporting={exportPlan.isPending}
              deleting={deletePlan.isPending}
              onExport={handleExport}
              onDelete={() => setDeleteOpen(true)}
            />
          </div>
        )}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!open && !deletePlan.isPending) setDeleteOpen(false);
        }}
        title="Delete lesson plan?"
        description={`Delete "${plan.title}"? This can't be undone.`}
        loading={deletePlan.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}

function PlanLoading() {
  return (
    <div className="flex flex-col gap-6">
      <BackButton label="My Lesson Plan" url="/teacher/lesson-planning" />
      <section className="flex justify-center rounded-ml bg-white py-16">
        <Spinner size={60} />
      </section>
    </div>
  );
}

/** Existing lesson plan: reuses the editor shell with the plan's status. */
function ExistingLessonPlanContent() {
  const { planId } = useParams<{ planId: string }>();
  const searchParams = useSearchParams();
  const planQuery = useGetLessonPlan(planId);

  if (planQuery.isPending) {
    return <PlanLoading />;
  }

  if (planQuery.isError || !planQuery.data) {
    return (
      <div className="flex flex-col gap-6">
        <BackButton label="My Lesson Plan" url="/teacher/lesson-planning" />
        <section className="flex flex-col items-center gap-3 rounded-ml bg-white py-12">
          <Text scale="content" className="text-neutrals-700">
            Couldn&apos;t load this lesson plan.
          </Text>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={planQuery.isRefetching}
            onClick={() => planQuery.refetch()}
          >
            Retry
          </Button>
        </section>
      </div>
    );
  }

  const plan = planQuery.data;
  const previewReturned =
    process.env.NODE_ENV === "development" &&
    plan.status === "draft" &&
    searchParams.get("preview") === "returned";

  // Local-only preview so the returned-plan UI can be developed before the
  // reviewer flow exists. Production builds never derive this state.
  const editorPlan: LessonPlanDetail = previewReturned
    ? {
        ...plan,
        status: "returned",
        status_label: "Returned for changes",
        reviews: [
          ...(plan.reviews ?? []),
          {
            id: "preview-returned-review",
            stage: "hod",
            action: "returned",
            actor_user_id: "preview-reviewer",
            comment:
              "Preview only: add an assessment for the second objective.",
            created_at: PREVIEW_RETURNED_AT,
          },
        ],
      }
    : plan;

  return <ExistingLessonPlanEditor key={plan.id} plan={editorPlan} />;
}

/**
 * The plan id comes from runtime URL data, so the reader waits inside Suspense
 * while Next prerenders the rest of the shell.
 */
export default function ExistingLessonPlanView() {
  return (
    <Suspense fallback={<PlanLoading />}>
      <ExistingLessonPlanContent />
    </Suspense>
  );
}
