"use client";

import { useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import FormModal from "@/components/ui/form-modal";
import { Input } from "@/components/ui/form";
import { useUpdateStandardSet } from "@/features/curricula/api/update-standard-set";
import {
  updateStandardSetSchema,
  type UpdateStandardSetFormData,
} from "@/features/curricula/schemas/update-standard-set-schema";
import { StandardSet } from "@/features/curricula/types/api/standard-set";
import { ApiError } from "@/lib/api";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  standardSet: StandardSet;
}

function renameDefaults(standardSet: StandardSet): UpdateStandardSetFormData {
  return { name: standardSet.name, code: standardSet.code };
}

/** Rename a school standard set. */
export default function RenameStandardSetModal({
  open,
  onOpenChange,
  standardSet,
}: Props) {
  const { mutate: updateStandardSet, isPending } = useUpdateStandardSet();
  const session = useModalSession();

  const methods = useForm<UpdateStandardSetFormData>({
    resolver: zodResolver(updateStandardSetSchema),
    defaultValues: renameDefaults(standardSet),
  });
  const { handleSubmit, reset } = methods;

  // Seed the form when the modal opens, not on every background refetch of the
  // set, so unsaved edits survive.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) reset(renameDefaults(standardSet));
    wasOpen.current = open;
  }, [open, standardSet, reset]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset(renameDefaults(standardSet));
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: UpdateStandardSetFormData) => {
    const code = values.code?.trim();
    const token = session.start();

    updateStandardSet(
      {
        standardSetId: standardSet.id,
        data: { name: values.name?.trim(), code: code ? code : undefined },
      },
      {
        onSuccess: () => {
          toast.success("Standard set renamed");

          // Don't close a form the user reopened after starting this request.
          if (session.isCurrent(token)) handleOpenChange(false);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't rename the standard set. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Rename Standard Set"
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
