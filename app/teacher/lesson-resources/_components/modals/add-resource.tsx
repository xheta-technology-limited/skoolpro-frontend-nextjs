"use client";

import { useEffect, useState } from "react";
import {
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";

import FormModal from "@/components/ui/form-modal";
import { Button } from "@/components/ui/custom-button";
import {
  Checkbox,
  DragNDrop,
  Input,
  Select,
  TextArea,
} from "@/components/ui/form";
import { Text } from "@/components/ui";
import { useListLevels } from "@/features/academic-year/api/list-levels";
import { useListArms } from "@/features/academic-year/api/list-arms";
import { useListSubjectsByClassSection } from "@/features/academic-year/api/list-subjects-by-class-section";
import { useCreateResource } from "@/features/learning-resources/api/create-resource";
import { useEditResource } from "@/features/learning-resources/api/edit-resource";
import {
  createResourceSchema,
  type CreateResourceFormData,
} from "@/features/learning-resources/schemas/create-resource-schema";
import {
  editResourceSchema,
  type EditResourceFormData,
} from "@/features/learning-resources/schemas/edit-resource-schema";
import type { LearningResource } from "@/features/learning-resources/types/api/learning-resource";

type ResourceKind =
  | "pdf"
  | "video"
  | "link"
  | "presentation"
  | "audio"
  | "image";

const KIND_OPTIONS: { value: ResourceKind; label: string }[] = [
  { value: "pdf", label: "PDF" },
  { value: "video", label: "Video" },
  { value: "link", label: "Link" },
  { value: "presentation", label: "Slides" },
  { value: "audio", label: "Audio" },
  { value: "image", label: "Image" },
];

const KIND_ACCEPT: Record<ResourceKind, Record<string, string[]> | undefined> =
  {
    pdf: { "application/pdf": [".pdf"] },
    video: { "video/*": [".mp4", ".mov", ".webm", ".mkv"] },
    link: undefined,
    presentation: {
      "application/vnd.openxmlformats-officedocument.presentationml.presentation":
        [".pptx"],
      "application/vnd.ms-powerpoint": [".ppt"],
    },
    audio: { "audio/*": [".mp3", ".wav", ".m4a", ".ogg"] },
    image: { "image/*": [".png", ".jpg", ".jpeg", ".webp", ".gif"] },
  };

const MAX_DESCRIPTION = 5000;

const normaliseKind = (kind?: string): ResourceKind =>
  KIND_OPTIONS.some((option) => option.value === kind)
    ? (kind as ResourceKind)
    : "pdf";

const kindSchema = z.object({
  kind: z.array(z.string()).min(1, "Select a resource type"),
});

const createResourceFormSchema = createResourceSchema.and(kindSchema);
const editResourceFormSchema = editResourceSchema.and(kindSchema);

type CreateResourceFormValues = z.infer<typeof createResourceFormSchema>;
type EditResourceFormValues = z.infer<typeof editResourceFormSchema>;

interface ResourceFieldsProps {
  mode: "create" | "edit";
}

function ResourceFields({ mode }: ResourceFieldsProps) {
  const { control, setValue } = useFormContext();
  const [level, setLevel] = useState("");

  const kindValue = useWatch({ control, name: "kind" });
  const kind = normaliseKind(Array.isArray(kindValue) ? kindValue[0] : undefined);

  const classSectionValue = useWatch({
    control,
    name: "class_section_id",
  });
  const classSectionId =
    typeof classSectionValue === "string" ? classSectionValue : "";

  const { data: levels } = useListLevels({ enabled: false });
  const { data: arms } = useListArms(level, { enabled: false });
  const { data: subjects } = useListSubjectsByClassSection(classSectionId, {
    enabled: false,
  });

  useEffect(() => {
    if (kind === "link") {
      setValue("file", undefined, { shouldValidate: false });
    } else if (mode === "create") {
      setValue("url", undefined, { shouldValidate: false });
    }
  }, [kind, mode, setValue]);

  const levelOptions = (levels ?? []).map((item) => ({
    value: item.id,
    label: item.name,
  }));
  const armOptions = (arms ?? []).map((item) => ({
    value: item.id,
    label: item.name,
  }));
  const subjectOptions = (subjects?.data ?? []).map((item) => ({
    value: item.id,
    label: item.subject.name,
  }));
  const topicOptions: { value: string; label: string }[] = [];

  return (
    <>
      <Input name="title" label="Enter resource title" />

      <TextArea
        name="description"
        label="Add a short description or instructions for using this resource"
        maxLength={MAX_DESCRIPTION}
      />

      <div className="flex flex-col gap-2">
        <Text
          as="span"
          scale="content"
          weight="accent"
          className="text-neutrals-900"
        >
          Resource type
        </Text>
        <Checkbox
          name="kind"
          options={KIND_OPTIONS}
          variant="grid"
          max={1}
          disabled={mode === "edit"}
        />
      </div>

      {kind === "link" ? (
        <Input name="url" label="Paste the link (http or https)" />
      ) : mode === "create" ? (
        <DragNDrop name="file" accept={KIND_ACCEPT[kind]} />
      ) : null}

      <div className="flex flex-col gap-2">
        <Text
          as="span"
          scale="content"
          weight="accent"
          className="text-neutrals-900"
        >
          Lesson details
        </Text>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {mode === "create" && (
            <Select
              name="subject_level_assignment_id"
              placeholder="Select subject"
              options={subjectOptions}
            />
          )}
          <Select
            name="level"
            value={level}
            onChange={setLevel}
            placeholder="Select class"
            options={levelOptions}
          />
          <Select
            name="class_section_id"
            placeholder="Select arm"
            options={armOptions}
          />
          <Select
            name="curriculum_topic_id"
            placeholder="Select topic"
            options={topicOptions}
          />
        </div>
      </div>
    </>
  );
}

function CreateResourceForm({ onClose }: { onClose: () => void }) {
  const methods = useForm<CreateResourceFormValues>({
    resolver: zodResolver(createResourceFormSchema),
    defaultValues: {
      kind: ["pdf"],
      title: "",
      description: "",
      subject_level_assignment_id: "",
      class_section_id: "",
      curriculum_topic_id: "",
      file: undefined,
      url: undefined,
      publish: undefined,
    },
  });
  const { handleSubmit } = methods;
  const { mutate, isPending } = useCreateResource();

  const submit = (values: CreateResourceFormValues, publish: boolean) => {
    const kind = normaliseKind(values.kind[0]);
    const payload: CreateResourceFormData = {
      title: values.title,
      description: values.description,
      subject_level_assignment_id: values.subject_level_assignment_id,
      class_section_id: values.class_section_id,
      curriculum_topic_id: values.curriculum_topic_id,
      file: kind === "link" ? undefined : values.file,
      url: kind === "link" ? values.url : undefined,
      publish,
    };

    mutate(payload, {
      onSuccess: () => {
        toast.success(publish ? "Resource published." : "Draft saved.");
        onClose();
      },
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        className="flex w-full flex-col gap-5"
        onSubmit={handleSubmit((values) => submit(values, true))}
      >
        <ResourceFields mode="create" />

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            loading={isPending}
            className="h-12 flex-1 rounded-[28px]"
            onClick={handleSubmit((values) => submit(values, false))}
          >
            Save as Draft
          </Button>
          <Button
            type="submit"
            loading={isPending}
            className="h-12 flex-1 rounded-[28px]"
          >
            Add Resource
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}

function EditResourceForm({
  resource,
  onClose,
}: {
  resource: LearningResource;
  onClose: () => void;
}) {
  const methods = useForm<EditResourceFormValues>({
    resolver: zodResolver(editResourceFormSchema),
    defaultValues: {
      kind: [normaliseKind(resource.kind)],
      title: resource.title,
      description: resource.description ?? "",
      url: resource.url ?? undefined,
      class_section_id: resource.class_section_id ?? "",
      curriculum_topic_id: resource.curriculum_topic_id ?? "",
    },
  });
  const { handleSubmit } = methods;
  const { mutate, isPending } = useEditResource();

  const submit = (values: EditResourceFormValues) => {
    const kind = normaliseKind(values.kind[0]);
    const data: EditResourceFormData = {
      title: values.title ?? null,
      description: values.description?.trim() ? values.description : null,
      class_section_id: values.class_section_id || null,
      curriculum_topic_id: values.curriculum_topic_id || null,
    };

    if (kind === "link") {
      data.url = values.url || null;
    }

    mutate(
      { id: resource.id, data },
      {
        onSuccess: () => {
          toast.success("Resource updated.");
          onClose();
        },
      }
    );
  };

  return (
    <FormProvider {...methods}>
      <form
        className="flex w-full flex-col gap-5"
        onSubmit={handleSubmit(submit)}
      >
        <ResourceFields mode="edit" />

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            className="h-12 flex-1 rounded-[28px]"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={isPending}
            className="h-12 flex-1 rounded-[28px]"
          >
            Save changes
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}

interface AddResourceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource?: LearningResource | null;
}

export default function AddResourceModal({
  open,
  onOpenChange,
  resource,
}: AddResourceModalProps) {
  const handleClose = () => onOpenChange(false);

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title={resource ? "Edit Resource" : "Add Resource"}
      maxWidth="max-w-144"
    >
      {open ? (
        resource ? (
          <EditResourceForm
            key={resource.id}
            resource={resource}
            onClose={handleClose}
          />
        ) : (
          <CreateResourceForm onClose={handleClose} />
        )
      ) : null}
    </FormModal>
  );
}
