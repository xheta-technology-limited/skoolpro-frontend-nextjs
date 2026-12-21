"use client";

import { useEffect, useMemo } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { Select } from "@/components/ui/form";
import { Button } from "@/components/ui/custom-button";
import { useListStages } from "@/features/academic-year/api/list-stages";
import { useCreateScope } from "@/features/curricula/api/create-scope";
import {
  addScopeSchema,
  WHOLE_STAGE,
  type AddScopeFormData,
} from "@/features/curricula/schemas/add-scope-schema";
import { ApiError } from "@/lib/api";

const DEFAULT_VALUES: AddScopeFormData = {
  education_stage_id: "",
  education_level_id: "",
  is_primary: false,
};

interface Props {
  curriculumId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Attach the curriculum to a stage (or a single level within it). */
export default function AddScopeModal({
  curriculumId,
  open,
  onOpenChange,
}: Props) {
  const {
    data: stages,
    isPending,
    isError: isStagesError,
    isRefetching: isStagesRefetching,
    refetch: refetchStages,
  } = useListStages({ enabled: open });
  const { mutate: createScope, isPending: isCreating } = useCreateScope();
  const session = useModalSession();
  const methods = useForm<AddScopeFormData>({
    resolver: zodResolver(addScopeSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const { handleSubmit, reset, register, setValue, control } = methods;
  const stageId = useWatch({ control, name: "education_stage_id" });

  const stageOptions = useMemo(
    () =>
      (stages ?? [])
        .filter((stage) => stage.is_active)
        .map((stage) => ({ value: stage.id, label: stage.name })),
    [stages]
  );

  const levelOptions = useMemo(() => {
    const stage = stages?.find((item) => item.id === stageId);
    const levels = (stage?.levels ?? []).filter((level) => level.is_active);

    return [
      { value: WHOLE_STAGE, label: "Whole stage" },
      ...levels.map((level) => ({ value: level.id, label: level.name })),
    ];
  }, [stages, stageId]);

  // A level belongs to one stage, so clear it whenever the stage changes.
  useEffect(() => {
    setValue("education_level_id", "");
  }, [stageId, setValue]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      session.invalidate();
      reset(DEFAULT_VALUES);
    }
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: AddScopeFormData) => {
    const levelId =
      values.education_level_id && values.education_level_id !== WHOLE_STAGE
        ? values.education_level_id
        : null;
    const token = session.start();

    createScope(
      {
        curriculumId,
        data: {
          education_stage_id: values.education_stage_id,
          education_level_id: levelId,
          is_primary: values.is_primary,
        },
      },
      {
        onSuccess: () => {
          toast.success("Scope added.");

          // Don't close a form the user reopened after starting this request.
          if (session.isCurrent(token)) handleOpenChange(false);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't add the scope. Please try again.");
          }
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Add Scope"
      maxWidth="max-w-150"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          {isStagesError ? (
            <div className="flex min-h-24 flex-col items-center justify-center gap-3 rounded-ml border border-grays-borders bg-white px-4 text-center text-[0.875rem] text-neutrals-700">
              <span>Couldn&apos;t load the stages.</span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={isStagesRefetching}
                onClick={() => refetchStages()}
              >
                Retry
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Select
                name="education_stage_id"
                placeholder="Select stage"
                options={stageOptions}
                isLoading={isPending}
              />
              <Select
                name="education_level_id"
                placeholder="Select level"
                options={levelOptions}
                disabled={!stageId}
              />
            </div>
          )}

          <label className="flex cursor-pointer items-center gap-3 text-[0.875rem] text-neutrals-800">
            <input
              type="checkbox"
              {...register("is_primary")}
              className="size-5 cursor-pointer accent-primary"
            />
            Make this the primary curriculum for the stage / level
          </label>

          <ModalActions
            submitLabel="Add Scope"
            onCancel={() => handleOpenChange(false)}
            loading={isCreating}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
