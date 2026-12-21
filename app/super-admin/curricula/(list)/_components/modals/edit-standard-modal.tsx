"use client";

import { useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { Input, TextArea } from "@/components/ui/form";
import FormModal from "@/components/ui/form-modal";
import { useUpdateStandard } from "@/features/curricula/api/update-standard";
import {
  updateStandardSchema,
  type UpdateStandardFormData,
} from "@/features/curricula/schemas/update-standard-schema";
import type { Standard } from "@/features/curricula/types/api/standard-set";
import { ApiError } from "@/lib/api";

const DESCRIPTION_MAX = 5000;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  standard: Standard;
}

function editDefaults(standard: Standard): UpdateStandardFormData {
  return { code: standard.code, description: standard.description };
}

/** Edit a standard's code and description. The parent can't change here. */
export default function EditStandardModal({
  open,
  onOpenChange,
  standard,
}: Props) {
  const { mutate: updateStandard, isPending } = useUpdateStandard();
  const session = useModalSession();

  const methods = useForm<UpdateStandardFormData>({
    resolver: zodResolver(updateStandardSchema),
    defaultValues: editDefaults(standard),
  });
  const { handleSubmit, reset } = methods;

  // Seed the form when the modal opens, not on every background refetch of the
  // set, so unsaved edits survive.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) reset(editDefaults(standard));
    wasOpen.current = open;
  }, [open, standard, reset]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset(editDefaults(standard));
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: UpdateStandardFormData) => {
    const token = session.start();

    updateStandard(
      { standardId: standard.id, data: values },
      {
        onSuccess: () => {
          toast.success("Standard updated");

          // Don't close a form the user reopened after starting this request.
          if (session.isCurrent(token)) handleOpenChange(false);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't update the standard. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Edit Standard"
      maxWidth="max-w-110"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            <Input name="code" label="Standard code" />
            <TextArea
              name="description"
              label="Description"
              maxLength={DESCRIPTION_MAX}
            />
          </div>

          <ModalActions
            submitLabel="Save changes"
            onCancel={() => handleOpenChange(false)}
            loading={isPending}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
