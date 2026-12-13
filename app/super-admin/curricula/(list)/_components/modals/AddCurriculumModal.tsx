"use client";

import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import CurriculumFormFields from "@/app/super-admin/curricula/_components/curriculum-form-fields";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { useCreateCurriculum } from "@/features/curricula/api/create-curriculum";
import {
  createCurriculumSchema,
  type CreateCurriculumFormData,
} from "@/features/curricula/schemas/create-curriculum-schema";
import { ApiError } from "@/lib/api";

// The design opens with WAEC ticked, so it's the starting selection.
const DEFAULT_VALUES: CreateCurriculumFormData = {
  name: "",
  code: "",
  // Empty so the select shows its placeholder; the schema rejects an
  // unset framework on submit.
  framework: "" as CreateCurriculumFormData["framework"],
  exam_bodies: ["waec"],
  description: "",
};

interface AddCurriculumModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddCurriculumModal({
  open,
  onOpenChange,
}: AddCurriculumModalProps) {
  const methods = useForm<CreateCurriculumFormData>({
    resolver: zodResolver(createCurriculumSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const { handleSubmit, reset } = methods;
  const { mutate: createCurriculum, isPending: isCreatePending } =
    useCreateCurriculum();
  const session = useModalSession();

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset();
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: CreateCurriculumFormData) => {
    const token = session.start();

    createCurriculum(
      {
        name: values.name.trim(),
        code: values.code?.trim() || null,
        framework: values.framework,
        exam_bodies: values.exam_bodies,
        description: values.description?.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("Curriculum created");

          // Don't close a form the user reopened after starting this request.
          if (session.isCurrent(token)) handleOpenChange(false);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't create the curriculum. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Add Curriculum"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <CurriculumFormFields />

          <ModalActions
            submitLabel="Add Curriculum"
            onCancel={() => handleOpenChange(false)}
            loading={isCreatePending}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
