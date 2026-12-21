"use client";

import { useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import CurriculumFormFields from "@/app/super-admin/curricula/_components/curriculum-form-fields";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { useUpdateCurriculum } from "@/features/curricula/api/update-curriculum";
import {
  updateCurriculumSchema,
  type UpdateCurriculumFormData,
} from "@/features/curricula/schemas/update-curriculum-schema";
import { Curriculum } from "@/features/curricula/types/api/curriculum";
import { ApiError } from "@/lib/api";

/** Prefills the form from the curriculum. */
function curriculumDefaults(
  curriculum: Curriculum
): UpdateCurriculumFormData {
  return {
    name: curriculum.name,
    code: curriculum.code,
    // The API's framework is the same enum the schema validates.
    framework: curriculum.framework as UpdateCurriculumFormData["framework"],
    exam_bodies: curriculum.exam_bodies,
    description: curriculum.description,
  };
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  curriculum: Curriculum;
}

/** Edit a curriculum's details. */
export default function EditCurriculumModal({
  open,
  onOpenChange,
  curriculum,
}: Props) {
  const { mutate: updateCurriculum, isPending } = useUpdateCurriculum();
  const session = useModalSession();

  const methods = useForm<UpdateCurriculumFormData>({
    resolver: zodResolver(updateCurriculumSchema),
    defaultValues: curriculumDefaults(curriculum),
  });
  const { handleSubmit, reset } = methods;

  // Seed the form when the modal opens (with the latest curriculum), not on
  // every background refetch, so unsaved edits survive.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) reset(curriculumDefaults(curriculum));
    wasOpen.current = open;
  }, [open, curriculum, reset]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset(curriculumDefaults(curriculum));
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: UpdateCurriculumFormData) => {
    // PATCH clears on null; an empty string is ambiguous.
    const code = values.code?.trim();
    const description = values.description?.trim();
    const token = session.start();

    updateCurriculum(
      {
        curriculumId: curriculum.id,
        data: {
          ...values,
          code: code ? code : null,
          description: description ? description : null,
        },
      },
      {
        onSuccess: () => {
          toast.success("Curriculum updated");

          // Don't close a form the user reopened after starting this request.
          if (session.isCurrent(token)) handleOpenChange(false);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't update the curriculum. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Edit Curriculum"
      maxWidth="max-w-125"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <CurriculumFormFields />

          <ModalActions
            submitLabel="Save changes"
            loading={isPending}
            onCancel={() => handleOpenChange(false)}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
