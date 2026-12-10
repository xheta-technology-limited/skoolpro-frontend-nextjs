"use client";

import { useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { Select } from "@/components/ui/form";
import { getStandardSet } from "@/features/curricula/api/get-standard-set";
import { useLinkObjectiveStandard } from "@/features/curricula/api/link-objective-standard";
import { useListStandardSets } from "@/features/curricula/api/list-standard-sets";
import { standardSetKeys } from "@/features/curricula/api/query-keys";
import type { Standard } from "@/features/curricula/types/api/standard-set";
import type { SyllabusObjective } from "@/features/curricula/types/api/syllabus-topic";

function flattenStandards(standards: Standard[]): Standard[] {
  return standards.flatMap((standard) => [
    standard,
    ...flattenStandards(standard.children),
  ]);
}

type StandardOption = {
  value: string;
  label: string;
  code: string;
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  objective: SyllabusObjective;
  subjectId: string;
  subjectName: string;
}

/** Link an objective to a standard (or unlink it) on a draft version. */
export default function LinkStandardModal({
  open,
  onOpenChange,
  objective,
  subjectId,
  subjectName,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { mutate: linkStandard, isPending } = useLinkObjectiveStandard();

  // The picker only offers standards from the subject's active sets.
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

  const standardOptions = useMemo<StandardOption[]>(() => {
    const byCode = new Map<string, StandardOption>();

    detailQueries.forEach((query) => {
      flattenStandards(query.data?.standards ?? []).forEach((standard) => {
        if (standard.retired) return;
        byCode.set(standard.code, {
          value: standard.id,
          code: standard.code,
          label: `${standard.code} · ${standard.description}`,
        });
      });
    });

    const options = [...byCode.values()];

    // Keep a retired link visible so it can be switched or cleared.
    if (
      objective.standard_id &&
      !options.some((option) => option.value === objective.standard_id)
    ) {
      const code = objective.standard_code ?? objective.standard?.code ?? "";
      const description = objective.standard?.description;

      options.unshift({
        value: objective.standard_id,
        code,
        label: description ? `${code} · ${description}` : code || "Linked standard",
      });
    }

    return options;
  }, [detailQueries, objective]);

  const defaultId =
    objective.standard_id ??
    standardOptions.find((option) => option.code === objective.standard_code)
      ?.value ??
    "";
  // `null` means untouched, so "none" (`""`) is preserved after a click.
  const value = selectedId ?? defaultId;

  const isOptionsLoading =
    setsQuery.isPending || detailQueries.some((query) => query.isPending);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const standardId = value || null;

    linkStandard(
      { objectiveId: objective.id, standardId },
      {
        onSuccess: () => {
          toast.success(standardId ? "Standard linked." : "Standard unlinked.");
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title="Link a standard"
      description={objective.statement}
      maxWidth="max-w-140"
    >
      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
        <Select
          name="standard_id"
          label="Standard"
          placeholder="Select a standard"
          options={[
            { value: "", label: "— none (unlink) —" },
            ...standardOptions.map(({ value: id, label }) => ({
              value: id,
              label,
            })),
          ]}
          searchable
          value={value}
          isLoading={isOptionsLoading}
          isLoadingText="Loading standards"
          disabled={!isOptionsLoading && standardOptions.length === 0}
          info={`Active standards in active sets mapped to ${subjectName}. Linking sets the objective's code; unlinking keeps the code as text.`}
          onChange={(nextValue) => setSelectedId(nextValue)}
        />

        {!isOptionsLoading && standardOptions.length === 0 && (
          <div className="flex min-h-24 items-center justify-center rounded-ml border border-grays-borders bg-white px-4 text-center text-[0.8125rem] text-neutrals-700">
            No active standard sets are mapped to {subjectName}. Install one on
            the Standards tab to link objectives.
          </div>
        )}

        <ModalActions
          submitLabel="Link"
          onCancel={() => onOpenChange(false)}
          loading={isPending}
        />
      </form>
    </FormModal>
  );
}
