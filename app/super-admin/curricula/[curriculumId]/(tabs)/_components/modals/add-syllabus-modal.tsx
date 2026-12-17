"use client";

import { useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { Input, Select } from "@/components/ui/form";
import { useListLevels } from "@/features/academic-year/api/list-levels";
import { useListSubjects } from "@/features/academic-year/api/list-subjects";
import { useCreateSyllabus } from "@/features/curricula/api/create-syllabus";
import { useGetCurriculum } from "@/features/curricula/api/get-curriculum";
import {
  createSyllabusSchema,
  type CreateSyllabusFormData,
} from "@/features/curricula/schemas/create-syllabus-schema";

const DEFAULT_VALUES: CreateSyllabusFormData = {
  subject_id: "",
  education_level_id: "",
  title: "",
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  curriculumId: string;
}

/** Add a syllabus to a curriculum. */
export default function AddSyllabusModal({
  open,
  onOpenChange,
  curriculumId,
}: Props) {
  const methods = useForm<CreateSyllabusFormData>({
    resolver: zodResolver(createSyllabusSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const { handleSubmit, reset } = methods;
  const { mutate: createSyllabus, isPending: isCreatePending } =
    useCreateSyllabus();

  const { data: curriculum } = useGetCurriculum(curriculumId);
  const { data: subjects, isPending: isSubjectsPending } = useListSubjects();
  const { data: levels, isPending: isLevelsPending } = useListLevels();

  const subjectOptions = useMemo(
    () =>
      (subjects ?? []).map((subject) => ({
        value: subject.id,
        label: subject.name,
      })),
    [subjects]
  );

  // A curriculum can be scoped to a whole stage, with no explicit levels, so
  // offer every active level belonging to its stage(s) instead.
  const levelOptions = useMemo(() => {
    const stageIds = new Set(
      curriculum?.scopes.map((scope) => scope.education_stage_id) ?? []
    );

    return (levels ?? [])
      .filter((level) => level.is_active)
      .filter(
        (level) =>
          stageIds.size === 0 || stageIds.has(level.education_stage_id)
      )
      .map((level) => ({ value: level.id, label: level.name }));
  }, [levels, curriculum]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: CreateSyllabusFormData) => {
    createSyllabus(
      {
        curriculumId,
        data: {
          subject_id: values.subject_id,
          education_level_id: values.education_level_id,
          // The API treats null as "derive the display title".
          title: values.title?.trim() || null,
        },
      },
      {
        onSuccess: ({ warnings }) => {
          toast.success("Syllabus added");
          // The syllabus is created either way; warnings are advisory.
          warnings.forEach((warning) => toast.warning(warning.message));
          handleOpenChange(false);
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Add Syllabus"
      maxWidth="max-w-110"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            <Select
              name="subject_id"
              placeholder="Select subject"
              options={subjectOptions}
              searchable
              isLoading={isSubjectsPending}
              isLoadingText="Loading subjects"
            />
            <Select
              name="education_level_id"
              placeholder="Select level"
              options={levelOptions}
              isLoading={isLevelsPending}
              isLoadingText="Loading levels"
            />
            <Input name="title" label="Enter title" />
          </div>

          <ModalActions
            submitLabel="Add Syllabus"
            onCancel={() => handleOpenChange(false)}
            loading={isCreatePending}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
