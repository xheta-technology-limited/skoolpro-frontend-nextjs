"use client";

import { useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { Input, Select, TextArea } from "@/components/ui/form";
import { useCreateStandard } from "@/features/curricula/api/create-standard";
import {
  createStandardSchema,
  type CreateStandardFormData,
} from "@/features/curricula/schemas/create-standard-schema";
import type { Standard } from "@/features/curricula/types/api/standard-set";
import { ApiError } from "@/lib/api";

const DESCRIPTION_MAX = 5000;

const DEFAULT_VALUES: CreateStandardFormData = {
  code: "",
  description: "",
};

/**
 * A standard can be a parent until it is at level 2; a child would be level 3.
 * The top-level set nodes are level 1.
 */
function parentOptions(
  standards: Standard[],
  depth = 1
): { value: string; label: string }[] {
  if (depth > 2) return [];

  return standards.flatMap((standard) => [
    {
      value: standard.id,
      label: `${standard.code} — ${standard.description}`,
    },
    ...parentOptions(standard.children, depth + 1),
  ]);
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  standardSetId: string;
  standards: Standard[];
}

/** Add a standard (strand, sub-strand or leaf) to a school set. */
export default function AddStandardModal({
  open,
  onOpenChange,
  standardSetId,
  standards,
}: Props) {
  const methods = useForm<CreateStandardFormData>({
    resolver: zodResolver(createStandardSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const { handleSubmit, reset } = methods;

  const { mutate: createStandard, isPending } = useCreateStandard();
  const session = useModalSession();

  const options = useMemo(
    () => [
      { value: "", label: "None (top level)" },
      ...parentOptions(standards),
    ],
    [standards]
  );

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset();
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: CreateStandardFormData) => {
    const token = session.start();

    createStandard(
      { standardSetId, data: values },
      {
        onSuccess: () => {
          toast.success("Standard added.");

          // Don't close a form the user reopened after starting this request.
          if (session.isCurrent(token)) handleOpenChange(false);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't add the standard. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Add standard"
      maxWidth="max-w-110"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            <Input name="code" label="Enter code" />
            <Select
              name="parent_id"
              placeholder="Select parent"
              options={options}
            />
            <TextArea
              name="description"
              label="Description"
              maxLength={DESCRIPTION_MAX}
            />
          </div>

          <ModalActions
            submitLabel="Add"
            onCancel={() => handleOpenChange(false)}
            loading={isPending}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
