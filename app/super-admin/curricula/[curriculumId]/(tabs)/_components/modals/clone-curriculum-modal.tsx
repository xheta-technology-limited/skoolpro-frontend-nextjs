"use client";

import { useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import FormModal from "@/components/ui/form-modal";
import { Input } from "@/components/ui/form";
import { useCloneCurriculum } from "@/features/curricula/api/clone-curriculum";
import {
  cloneCurriculumSchema,
  type CloneCurriculumFormData,
} from "@/features/curricula/schemas/clone-curriculum-schema";
import { Curriculum } from "@/features/curricula/types/api/curriculum";
import { useProgressRouter } from "@/features/page-loader";
import { ApiError } from "@/lib/api";

/** Prefills the next academic year, e.g. "Maths 2027" / "MTH27". */
function cloneDefaults(curriculum: Curriculum): CloneCurriculumFormData {
  const nextYear = new Date().getFullYear() + 1;
  const yearSuffix = String(nextYear).slice(-2);

  return {
    name: `${curriculum.name} ${nextYear}`,
    code: curriculum.code ? `${curriculum.code}${yearSuffix}` : "",
  };
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  curriculum: Curriculum;
}

/** Clone a curriculum with a new name and code. */
export default function CloneCurriculumModal({
  open,
  onOpenChange,
  curriculum,
}: Props) {
  const router = useProgressRouter();
  const { mutate: cloneCurriculum, isPending } = useCloneCurriculum();
  const session = useModalSession();

  const methods = useForm<CloneCurriculumFormData>({
    resolver: zodResolver(cloneCurriculumSchema),
    defaultValues: cloneDefaults(curriculum),
  });
  const { handleSubmit, reset } = methods;

  // Seed the form when the modal opens (with the latest curriculum), not on
  // every background refetch, so unsaved edits survive.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) reset(cloneDefaults(curriculum));
    wasOpen.current = open;
  }, [open, curriculum, reset]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset(cloneDefaults(curriculum));
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: CloneCurriculumFormData) => {
    const code = values.code?.trim();
    const token = session.start();

    cloneCurriculum(
      {
        curriculumId: curriculum.id,
        data: { name: values.name, code: code ? code : null },
      },
      {
        onSuccess: (clone) => {
          toast.success("Curriculum cloned");

          // Don't close or navigate away from a session opened after this one.
          if (!session.isCurrent(token)) return;

          handleOpenChange(false);
          router.push(`/super-admin/curricula/${clone.id}`);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't clone the curriculum. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Clone Curriculum"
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
            submitLabel="Clone"
            loading={isPending}
            onCancel={() => handleOpenChange(false)}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
