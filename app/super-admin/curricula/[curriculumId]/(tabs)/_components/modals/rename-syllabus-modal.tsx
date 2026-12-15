"use client";

import { useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { Input } from "@/components/ui/form";
import FormModal from "@/components/ui/form-modal";
import { useUpdateSyllabus } from "@/features/curricula/api/update-syllabus";
import {
  updateSyllabusSchema,
  type UpdateSyllabusFormData,
} from "@/features/curricula/schemas/update-syllabus-schema";
import type { Syllabus } from "@/features/curricula/types/api/syllabus";
import { ApiError } from "@/lib/api";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  syllabus: Syllabus;
}

function renameDefaults(syllabus: Syllabus): UpdateSyllabusFormData {
  return { title: syllabus.title ?? "" };
}

/** Rename a syllabus. An empty title restores the generated default. */
export default function RenameSyllabusModal({
  open,
  onOpenChange,
  syllabus,
}: Props) {
  const { mutate: updateSyllabus, isPending } = useUpdateSyllabus();
  const session = useModalSession();

  const methods = useForm<UpdateSyllabusFormData>({
    resolver: zodResolver(updateSyllabusSchema),
    defaultValues: renameDefaults(syllabus),
  });
  const { handleSubmit, reset } = methods;

  // Seed the form when the modal opens, not on every background refetch of the
  // list, so unsaved edits survive.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) reset(renameDefaults(syllabus));
    wasOpen.current = open;
  }, [open, syllabus, reset]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset(renameDefaults(syllabus));
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: UpdateSyllabusFormData) => {
    const token = session.start();

    updateSyllabus(
      { syllabusId: syllabus.id, data: values },
      {
        onSuccess: () => {
          toast.success("Syllabus renamed");

          // Don't close a form the user reopened after starting this request.
          if (session.isCurrent(token)) handleOpenChange(false);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't rename the syllabus. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Rename Syllabus"
      maxWidth="max-w-110"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <div className="flex flex-col gap-1">
            <Input name="title" label="Syllabus title" />
            <span className="text-[0.75rem] text-neutrals-600">
              Leave it empty to use the default title: {syllabus.display_title}
            </span>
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
