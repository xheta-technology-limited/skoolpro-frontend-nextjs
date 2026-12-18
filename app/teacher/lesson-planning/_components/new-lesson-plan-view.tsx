"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/custom-button";
import { useCreateLessonPlan } from "@/features/lesson-plans/api/create-lesson-plan";
import { useSubmitLessonPlan } from "@/features/lesson-plans/api/submit-lesson-plan";
import {
  emptyLessonPlanForm,
  LessonPlanFormData,
  lessonPlanFormSchema,
} from "@/features/lesson-plans/schemas/lesson-plan-form-schema";
import { useProgressRouter } from "@/features/page-loader";

import LessonPlanEditor from "./lesson-plan-editor";
import { toCreateLessonPlanPayload } from "./lesson-plan-mappers";

/** New Lesson Plan: the manual editor, saved as a draft. */
export default function NewLessonPlanView() {
  const router = useProgressRouter();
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

  const onSubmit = async (
    values: LessonPlanFormData,
    mode: "draft" | "submit"
  ) => {
    setPendingMode(mode);

    try {
      const plan = await createPlan.mutateAsync(
        toCreateLessonPlanPayload(values)
      );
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

  return (
    <LessonPlanEditor
      form={form}
      heading="New Lesson Plan"
      description="Choose the class and topic, then write the plan. It's saved as a draft, and nobody sees it until you submit it for review."
      actions={({ canPlan }) => (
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
      )}
    />
  );
}
