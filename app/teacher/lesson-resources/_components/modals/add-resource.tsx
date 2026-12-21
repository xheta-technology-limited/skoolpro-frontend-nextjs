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
  CompactCheckbox,
  DragNDrop,
  Input,
  Select,
  TextArea,
} from "@/components/ui/form";
import { Text } from "@/components/ui";
import { useListSubjects } from "@/features/academic-year/api/list-subjects";
import { useListAssignmentsBySubject } from "@/features/academic-year/api/list-assignments-by-subject";
import { useListClassSections } from "@/features/academic-year/api/list-class-sections";
import { useListSubjectAssignmentTopics } from "@/features/academic-year/api/list-subject-assignment-topics";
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
import type { Kind as ResourceKind } from "@/features/learning-resources/types/api/learning-resource";

const KIND_OPTIONS: { value: ResourceKind; label: string }[] = [
  { value: "pdf", label: "PDF" },
  { value: "video", label: "Video" },
  { value: "link", label: "Link" },
  { value: "presentation", label: "Slides" },
  { value: "audio", label: "Audio" },
  { value: "image", label: "Image" },
  { value: "document", label: "Document" },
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
    document: {
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "application/vnd.oasis.opendocument.text": [".odt"],
      "text/plain": [".txt"],
      "text/rtf": [".rtf"],
    },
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

type CreateResourceFormInput = z.input<typeof createResourceFormSchema>;
type CreateResourceFormValues = z.output<typeof createResourceFormSchema>;
type EditResourceFormValues = z.infer<typeof editResourceFormSchema>;

interface ResourceFieldsProps {
  mode: "create" | "edit";
  assignmentId?: string;
}

function ResourceFields({ mode, assignmentId }: ResourceFieldsProps) {
  const { control, setValue } = useFormContext();
  const [subjectId, setSubjectId] = useState("");

  const kindValue = useWatch({ control, name: "kind" });
  const kind = normaliseKind(
    Array.isArray(kindValue) ? kindValue[0] : undefined
  );

  const assignmentValue = useWatch({
    control,
    name: "subject_level_assignment_id",
  });
  const selectedAssignmentId =
    mode === "edit"
      ? assignmentId ?? ""
      : typeof assignmentValue === "string"
      ? assignmentValue
      : "";

  const { data: subjects, isPending: isSubjectsPending } = useListSubjects(
    undefined,
    { refetchOnWindowFocus: false }
  );
  const { data: assignments, isPending: isAssignmentsPending } =
    useListAssignmentsBySubject(subjectId, {
      enabled: Boolean(subjectId),
      refetchOnWindowFocus: false,
    });
  const { data: arms } = useListClassSections({
    refetchOnWindowFocus: false,
  });
  const { data: topics, isPending: isTopicsPending } =
    useListSubjectAssignmentTopics(selectedAssignmentId, {
      enabled: Boolean(selectedAssignmentId),
      refetchOnWindowFocus: false,
    });

  useEffect(() => {
    if (kind === "link") {
      setValue("file", undefined, { shouldValidate: false });
    } else if (mode === "create") {
      setValue("url", undefined, { shouldValidate: false });
    }
  }, [kind, mode, setValue]);

  useEffect(() => {
    if (mode === "create") {
      setValue("curriculum_topic_id", "", { shouldValidate: false });
    }
  }, [mode, selectedAssignmentId, setValue]);

  const subjectOptions = (subjects ?? []).map((item) => ({
    value: item.id,
    label: item.name,
  }));
  const subjectName =
    subjects?.find((subject) => subject.id === subjectId)?.name ?? "";
  const assignmentOptions = (assignments ?? []).map((item) => ({
    value: item.id,
    label: `${item.level.name} • ${subjectName}`,
  }));
  const armOptions = (arms ?? []).map((item) => ({
    value: item.id,
    label: item.name,
  }));
  const topicOptions = (topics?.topics ?? []).map((item) => ({
    value: item.id,
    label: item.title,
  }));

  const handleSubjectChange = (value: string) => {
    setSubjectId(value);
    setValue("subject_level_assignment_id", "", { shouldValidate: false });
    setValue("curriculum_topic_id", "", { shouldValidate: false });
  };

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
        <div className="grid grid-cols-3 gap-3">
          {KIND_OPTIONS.map((option) => (
            <CompactCheckbox
              key={option.value}
              id={`kind-${option.value}`}
              name="kind"
              label={option.label}
              value={option.value}
              variant="icon_left"
              disabled={mode === "edit"}
              checked={kind === option.value}
              onChange={() =>
                setValue("kind", [option.value], { shouldValidate: true })
              }
            />
          ))}
        </div>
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
            <>
              <Select
                name="subject"
                placeholder="Select subject"
                options={subjectOptions}
                value={subjectId}
                onChange={handleSubjectChange}
                isLoading={isSubjectsPending}
              />
              <Select
                name="subject_level_assignment_id"
                placeholder="Select assignment"
                options={assignmentOptions}
                disabled={!subjectId}
                isLoading={Boolean(subjectId) && isAssignmentsPending}
              />
            </>
          )}
          <Select
            name="class_section_id"
            placeholder="All arms"
            options={armOptions}
          />
          <Select
            name="curriculum_topic_id"
            placeholder="Select topic(optional)"
            options={topicOptions}
            disabled={!selectedAssignmentId}
            isLoading={Boolean(selectedAssignmentId) && isTopicsPending}
          />
        </div>
      </div>
    </>
  );
}

function CreateResourceForm({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated?: (resource: LearningResource, published: boolean) => void;
}) {
  const methods = useForm<
    CreateResourceFormInput,
    unknown,
    CreateResourceFormValues
  >({
    resolver: zodResolver(createResourceFormSchema),
    defaultValues: {
      kind: ["pdf"],
      title: "",
      description: "",
      subject_level_assignment_id: "",
      class_section_id: undefined,
      curriculum_topic_id: undefined,
      file: undefined,
      url: undefined,
      publish: undefined,
    },
  });
  const { handleSubmit } = methods;
  const { mutate, isPending } = useCreateResource();
  const [pendingAction, setPendingAction] = useState<
    "draft" | "publish" | null
  >(null);

  const submit = (values: CreateResourceFormValues, publish: 0 | 1) => {
    const kind = normaliseKind(values.kind[0]);
    const payload: CreateResourceFormData = {
      title: values.title,
      description: values.description,
      subject_level_assignment_id: values.subject_level_assignment_id,
      class_section_id: values.class_section_id || undefined,
      curriculum_topic_id: values.curriculum_topic_id || undefined,
      file: kind === "link" ? undefined : values.file,
      url: kind === "link" ? values.url : undefined,
      publish,
    };

    setPendingAction(publish === 1 ? "publish" : "draft");
    mutate(payload, {
      onSuccess: (resource) => {
        toast.success(publish === 1 ? "Resource published." : "Draft saved.");
        onCreated?.(resource, publish === 1);
        onClose();
      },
      onSettled: () => setPendingAction(null),
    });
  };

  return (
    <FormProvider {...methods}>
      <form
        className="flex w-full flex-col gap-5"
        onSubmit={handleSubmit((values) => submit(values, 1))}
      >
        <ResourceFields mode="create" />

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            loading={pendingAction === "draft"}
            disabled={isPending}
            className="h-12 flex-1 rounded-[28px]"
            onClick={handleSubmit((values) => submit(values, 0))}
          >
            Save as Draft
          </Button>
          <Button
            type="submit"
            loading={pendingAction === "publish"}
            disabled={isPending}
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
      curriculum_topic_id: values.curriculum_topic_id || null,
    };

    if (values.class_section_id) {
      data.class_section_id = values.class_section_id;
    }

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
        <ResourceFields
          mode="edit"
          assignmentId={resource.subject_level_assignment_id}
        />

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
  /** Called after a new resource is created, with whether it was published. */
  onCreated?: (resource: LearningResource, published: boolean) => void;
}

export default function AddResourceModal({
  open,
  onOpenChange,
  resource,
  onCreated,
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
          <CreateResourceForm onClose={handleClose} onCreated={onCreated} />
        )
      ) : null}
    </FormModal>
  );
}
