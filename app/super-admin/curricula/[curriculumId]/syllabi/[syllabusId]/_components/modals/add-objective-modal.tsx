"use client";

import { useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueries } from "@tanstack/react-query";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { Input, Select, TextArea } from "@/components/ui/form";
import { useCreateObjective } from "@/features/curricula/api/create-objective";
import { getStandardSet } from "@/features/curricula/api/get-standard-set";
import { useLinkObjectiveStandard } from "@/features/curricula/api/link-objective-standard";
import { useListStandardSets } from "@/features/curricula/api/list-standard-sets";
import { standardSetKeys } from "@/features/curricula/api/query-keys";
import { useUpdateObjective } from "@/features/curricula/api/update-objective";
import {
  BLOOM_LEVEL_OPTIONS,
  OBJECTIVE_TYPE_OPTIONS,
} from "@/features/curricula/constants";
import {
  createObjectiveSchema,
  type CreateObjectiveFormData,
} from "@/features/curricula/schemas/create-objective-schema";
import type { Standard } from "@/features/curricula/types/api/standard-set";
import type {
  SyllabusObjective,
  SyllabusTopicNode,
} from "@/features/curricula/types/api/syllabus-topic";
import { ApiError } from "@/lib/api";

const DESCRIPTION_MAX = 200;

function buildDefaultValues(
  objective?: SyllabusObjective
): CreateObjectiveFormData {
  return {
    statement: objective?.statement ?? "",
    type: objective?.type ?? "",
    bloom_level: objective?.bloom_level ?? "",
    standard_code:
      objective?.standard_code ?? objective?.standard?.code ?? "",
  };
}

function flattenStandards(standards: Standard[]): Standard[] {
  return standards.flatMap((standard) => [
    standard,
    ...flattenStandards(standard.children),
  ]);
}

function topicLabel(topic: SyllabusTopicNode) {
  return topic.code ? `${topic.code} ${topic.title}` : topic.title;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: SyllabusTopicNode;
  subjectId: string;
  /** When present the modal edits this objective instead of adding one. */
  objective?: SyllabusObjective;
}

/** Add or edit a learning objective on a topic or subtopic. */
export default function AddObjectiveModal({
  open,
  onOpenChange,
  topic,
  subjectId,
  objective,
}: Props) {
  const defaultValues = useMemo(
    () => buildDefaultValues(objective),
    [objective]
  );
  const methods = useForm<CreateObjectiveFormData>({
    resolver: zodResolver(createObjectiveSchema),
    defaultValues,
  });
  const { handleSubmit, reset, setValue, control } = methods;
  const { mutateAsync: createObjective, isPending: isCreatePending } =
    useCreateObjective();
  const { mutateAsync: updateObjective, isPending: isUpdatePending } =
    useUpdateObjective();
  const { mutateAsync: linkStandard, isPending: isLinkPending } =
    useLinkObjectiveStandard();

  const [selectedStandardId, setSelectedStandardId] = useState(
    objective?.standard_id ?? ""
  );
  // Remembers an objective created by a submit whose follow-up link failed, so
  // retrying the modal links it instead of creating a duplicate.
  const [createdObjectiveId, setCreatedObjectiveId] = useState<string | null>(
    null
  );

  // Standards are scoped to the syllabus's subject so the picker stays useful.
  const setsQuery = useListStandardSets(
    { subject_id: subjectId, active: true },
    { enabled: open }
  );

  const setIds = setsQuery.data?.map((set) => set.id) ?? [];
  const detailQueries = useQueries({
    queries: setIds.map((id) => ({
      queryKey: standardSetKeys.detail(id),
      queryFn: () => getStandardSet(id),
      enabled: open,
    })),
  });

  const standardsById = useMemo(() => {
    const byId = new Map<string, Standard>();

    detailQueries.forEach((query) => {
      flattenStandards(query.data?.standards ?? []).forEach((standard) => {
        if (!standard.retired) byId.set(standard.id, standard);
      });
    });

    return byId;
  }, [detailQueries]);

  const standardOptions = useMemo(() => {
    const seenCodes = new Set<string>();

    return [...standardsById.values()]
      .filter((standard) => {
        if (seenCodes.has(standard.code)) return false;
        seenCodes.add(standard.code);
        return true;
      })
      .map((standard) => ({
        value: standard.id,
        label: `${standard.code} — ${standard.description}`,
      }));
  }, [standardsById]);

  // Typing a code that doesn't match the picked standard turns the choice back
  // into free text, so saving unlinks instead of keeping a stale link. The
  // select mirrors this by clearing whenever the code drifts from the standard.
  const standardCode = useWatch({ control, name: "standard_code" });

  const expectedStandardCode = selectedStandardId
    ? standardsById.get(selectedStandardId)?.code ??
      (objective?.standard_id === selectedStandardId
        ? objective?.standard?.code ?? objective?.standard_code
        : undefined)
    : undefined;

  const effectiveStandardId =
    selectedStandardId &&
    expectedStandardCode != null &&
    standardCode === expectedStandardCode
      ? selectedStandardId
      : "";

  const isStandardsLoading =
    setsQuery.isPending || detailQueries.some((query) => query.isPending);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      reset(defaultValues);
      setSelectedStandardId(objective?.standard_id ?? "");
      setCreatedObjectiveId(null);
    }
    onOpenChange(nextOpen);
  }

  const isPending = isCreatePending || isUpdatePending || isLinkPending;

  const onSubmit = async (values: CreateObjectiveFormData) => {
    try {
      if (objective) {
        await updateObjective({ objectiveId: objective.id, data: values });

        const nextStandardId = effectiveStandardId || null;
        if (nextStandardId !== (objective.standard_id ?? null)) {
          await linkStandard({
            objectiveId: objective.id,
            standardId: nextStandardId,
          });
        }

        toast.success("Objective updated");
      } else {
        let objectiveId = createdObjectiveId;

        if (objectiveId) {
          // The earlier submit created it but failed to link; finish that
          // objective instead of creating a second one.
          await updateObjective({ objectiveId, data: values });
        } else {
          const created = await createObjective({
            topicId: topic.id,
            data: values,
          });
          objectiveId = created.id;
          setCreatedObjectiveId(created.id);
        }

        if (effectiveStandardId) {
          await linkStandard({
            objectiveId,
            standardId: effectiveStandardId,
          });
        }

        toast.success("Objective added");
      }

      handleOpenChange(false);
    } catch (error) {
      // The API client already toasts HTTP errors; surface only the ones it
      // can't (e.g. a dropped connection) and keep the modal open.
      if (!(error instanceof ApiError)) {
        toast.error("Couldn't save the objective. Please try again.");
      }
    }
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title={objective ? "Edit Objective" : "Add Objective"}
      description={`Under ${topicLabel(topic)}`}
    >
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex w-full flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            <TextArea
              name="statement"
              label="Statement"
              maxLength={DESCRIPTION_MAX}
            />
            <Select
              name="type"
              placeholder="Select type"
              options={OBJECTIVE_TYPE_OPTIONS}
            />
            <Select
              name="bloom_level"
              placeholder="Select blooms level"
              options={BLOOM_LEVEL_OPTIONS}
            />
            <Select
              name="standard"
              placeholder="Select standard"
              options={standardOptions}
              searchable
              isLoading={isStandardsLoading}
              isLoadingText="Loading standards"
              value={effectiveStandardId}
              onChange={(value) => {
                setSelectedStandardId(value);
                setValue("standard_code", standardsById.get(value)?.code ?? "", {
                  shouldValidate: true,
                });
              }}
            />
            <Input name="standard_code" label="Enter standard code" />
          </div>

          <ModalActions
            submitLabel={objective ? "Save changes" : "Add Objective"}
            onCancel={() => handleOpenChange(false)}
            loading={isPending}
          />
        </form>
      </FormProvider>
    </FormModal>
  );
}
