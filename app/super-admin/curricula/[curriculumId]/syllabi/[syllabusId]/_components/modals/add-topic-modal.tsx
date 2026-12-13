"use client";

import { useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { Input, Select, TextArea } from "@/components/ui/form";
import { useCreateTopic } from "@/features/curricula/api/create-topic";
import { useUpdateTopic } from "@/features/curricula/api/update-topic";
import {
  createTopicSchema,
  type CreateTopicFormData,
} from "@/features/curricula/schemas/create-topic-schema";
import type { SyllabusTopicNode } from "@/features/curricula/types/api/syllabus-topic";

const TERM_OPTIONS = [
  { value: "1", label: "Term 1" },
  { value: "2", label: "Term 2" },
  { value: "3", label: "Term 3" },
];

const DESCRIPTION_MAX = 200;

function buildDefaultValues(
  topic?: SyllabusTopicNode
): CreateTopicFormData {
  return {
    title: topic?.title ?? "",
    code: topic?.code ?? "",
    suggested_term_index:
      topic?.suggested_term_index != null
        ? String(topic.suggested_term_index)
        : "",
    suggested_periods:
      topic?.suggested_periods != null ? String(topic.suggested_periods) : "",
    description: topic?.description ?? "",
  };
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versionId: string;
  /** Set to add a subtopic under this top-level topic. */
  parentId?: string | null;
  /** When present the modal edits this topic instead of adding one. */
  topic?: SyllabusTopicNode;
}

/** Add or edit a topic (or subtopic) in a draft syllabus version. */
export default function AddTopicModal({
  open,
  onOpenChange,
  versionId,
  parentId,
  topic,
}: Props) {
  const defaultValues = useMemo(() => buildDefaultValues(topic), [topic]);
  const methods = useForm<CreateTopicFormData>({
    resolver: zodResolver(createTopicSchema),
    defaultValues,
  });
  const { handleSubmit, reset } = methods;
  const { mutate: createTopic, isPending: isCreatePending } = useCreateTopic();
  const { mutate: updateTopic, isPending: isUpdatePending } = useUpdateTopic();

  // Keep a term outside the usual 1–3 range selectable so editing can't blank it.
  const termOptions = useMemo(() => {
    const index = topic?.suggested_term_index;
    if (
      index == null ||
      TERM_OPTIONS.some((option) => option.value === String(index))
    ) {
      return TERM_OPTIONS;
    }

    return [...TERM_OPTIONS, { value: String(index), label: `Term ${index}` }];
  }, [topic]);

  const isPending = isCreatePending || isUpdatePending;

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) reset(defaultValues);
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: CreateTopicFormData) => {
    if (topic) {
      updateTopic(
        { topicId: topic.id, data: values },
        {
          onSuccess: () => {
            toast.success("Topic updated");
            handleOpenChange(false);
          },
        }
      );
      return;
    }

    createTopic(
      {
        versionId,
        data: { ...values, parent_id: parentId ?? null },
      },
      {
        onSuccess: () => {
          toast.success("Topic added");
          handleOpenChange(false);
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title={topic ? "Edit Topic" : "Add Topic"}
      maxWidth="max-w-140"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            <Input name="title" label="Enter title" />
            <Input name="code" label="Enter code" />
            <Select
              name="suggested_term_index"
              label="Suggested term"
              options={termOptions}
            />
            <Input
              name="suggested_periods"
              label="Suggested period"
              inputMode="numeric"
            />
            <TextArea
              name="description"
              label="Description"
              maxLength={DESCRIPTION_MAX}
            />
          </div>

          <ModalActions
            submitLabel={topic ? "Save changes" : "Add Topic"}
            onCancel={() => handleOpenChange(false)}
            loading={isPending}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}

