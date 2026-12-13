"use client";

import { useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { Input, Select } from "@/components/ui/form";
import { useListSubjects } from "@/features/academic-year/api/list-subjects";
import { useCreateStandardSet } from "@/features/curricula/api/create-standard-set";
import { CURRICULUM_FRAMEWORK_OPTIONS } from "@/features/curricula/constants";
import {
  createStandardSetSchema,
  type CreateStandardSetFormData,
} from "@/features/curricula/schemas/create-standard-set-schema";
import { ApiError } from "@/lib/api";

const DEFAULT_VALUES: CreateStandardSetFormData = {
  name: "",
  code: "",
  // Empty so the select shows its placeholder; the schema rejects an
  // unset framework on submit.
  framework: "" as CreateStandardSetFormData["framework"],
  subject_id: "",
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Create a school standard set. */
export default function NewStandardSetModal({ open, onOpenChange }: Props) {
  const methods = useForm<CreateStandardSetFormData>({
    resolver: zodResolver(createStandardSetSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const { handleSubmit, reset } = methods;

  const { mutate: createStandardSet, isPending } = useCreateStandardSet();
  const { data: subjects, isPending: isSubjectsPending } = useListSubjects();
  const session = useModalSession();

  const subjectOptions = useMemo(
    () =>
      (subjects ?? []).map((subject) => ({
        value: subject.id,
        label: subject.name,
      })),
    [subjects]
  );

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset();
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: CreateStandardSetFormData) => {
    const token = session.start();

    createStandardSet(
      {
        name: values.name.trim(),
        code: values.code.trim(),
        framework: values.framework,
        subject_id: values.subject_id?.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("Standard set created");

          // Don't close a form the user reopened after starting this request.
          if (session.isCurrent(token)) handleOpenChange(false);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't create the standard set. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="New Standard Set"
      maxWidth="max-w-110"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            <Input name="name" label="Enter name" />
            <Input name="code" label="Enter code" />
            <Select
              name="framework"
              placeholder="Select framework"
              options={CURRICULUM_FRAMEWORK_OPTIONS}
            />
            <Select
              name="subject_id"
              placeholder="Select subject"
              options={subjectOptions}
              searchable
              isLoading={isSubjectsPending}
              isLoadingText="Loading subjects"
            />
          </div>

          <ModalActions
            submitLabel="Create set"
            onCancel={() => handleOpenChange(false)}
            loading={isPending}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
