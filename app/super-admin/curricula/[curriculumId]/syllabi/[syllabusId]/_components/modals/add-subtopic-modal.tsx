"use client";

import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { Input, Select, TextArea } from "@/components/ui/form";
import { useCreateTopic } from "@/features/curricula/api/create-topic";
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

const DEFAULT_VALUES: CreateTopicFormData = {
  title: "",
  code: "",
  suggested_term_index: "",
  suggested_periods: "",
  description: "",
};

function topicLabel(topic: SyllabusTopicNode) {
  return topic.code ? `${topic.code} ${topic.title}` : topic.title;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versionId: string;
  parent: SyllabusTopicNode;
}

/** Add a subtopic under an existing top-level topic. */
export default function AddSubtopicModal({
  open,
  onOpenChange,
  versionId,
  parent,
}: Props) {
  const methods = useForm<CreateTopicFormData>({
    resolver: zodResolver(createTopicSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const { handleSubmit, reset } = methods;
  const { mutate: createTopic, isPending: isCreatePending } = useCreateTopic();

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  const onSubmit = (values: CreateTopicFormData) => {
    // "Same as parent" is the default: inherit the parent's suggested term.
    const suggestedTermIndex =
      values.suggested_term_index ||
      (parent.suggested_term_index != null
        ? String(parent.suggested_term_index)
        : "");

    createTopic(
      {
        versionId,
        data: {
          ...values,
          suggested_term_index: suggestedTermIndex,
          parent_id: parent.id,
        },
      },
      {
        onSuccess: () => {
          toast.success("Subtopic added");
          handleOpenChange(false);
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Add Subtopic"
      description={`Under ${topicLabel(parent)}`}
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
              placeholder="Same as parent"
              options={TERM_OPTIONS}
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
            submitLabel="Add Subtopic"
            onCancel={() => handleOpenChange(false)}
            loading={isCreatePending}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
