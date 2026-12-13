"use client";

import { useMemo, useState } from "react";
import { RecordCircle, StopCircle } from "iconsax-reactjs";

import { Spinner } from "@/components/animations";
import { MiniSelector } from "@/components/common";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { useListStages } from "@/features/academic-year/api/list-stages";
import { useListLevelCurricula } from "@/features/curricula/api/list-level-curricula";
import type { Curriculum } from "@/features/curricula/types/api/curriculum";

interface Props {
  curriculum: Curriculum;
}

/** Preview of the curriculum picker shown on "New scheme of work" for a level. */
export default function LevelPickerTab({ curriculum }: Props) {
  const {
    data: stages,
    isPending: isStagesPending,
    isError: isStagesError,
    isRefetching: isStagesRefetching,
    refetch: refetchStages,
  } = useListStages();

  const levels = useMemo(
    () =>
      (stages ?? []).flatMap((stage) =>
        stage.levels.map((level) => ({
          ...level,
          stageName: stage.name,
        }))
      ),
    [stages]
  );

  // Default to this curriculum's own level override, else its stage's first
  // level, so the preview opens on a level the curriculum actually covers.
  const defaultLevelId = useMemo(() => {
    const ownOverride = curriculum.scopes.find(
      (scope) => scope.education_level_id !== null
    );
    if (ownOverride?.education_level_id) return ownOverride.education_level_id;

    const stageIds = new Set(
      curriculum.scopes.map((scope) => scope.education_stage_id)
    );

    return (
      levels.find((level) => stageIds.has(level.education_stage_id))?.id ??
      levels[0]?.id ??
      ""
    );
  }, [curriculum.scopes, levels]);

  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);
  // A refetch can remove the selected level; fall back to the default so the
  // preview and its options query stay on a level that still exists.
  const levelId =
    levels.find((item) => item.id === selectedLevelId)?.id ?? defaultLevelId;
  const level = levels.find((item) => item.id === levelId);

  const {
    data: options = [],
    isPending: isOptionsPending,
    isError: isOptionsError,
    isRefetching: isOptionsRefetching,
    refetch: refetchOptions,
  } = useListLevelCurricula(levelId, { enabled: Boolean(levelId) });

  if (isStagesError || isOptionsError) {
    return (
      <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-ml bg-primary-bg px-4 text-center text-[0.875rem] text-neutrals-700">
        <span>Couldn&apos;t load the curriculum picker.</span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={isStagesRefetching || isOptionsRefetching}
          onClick={() => {
            refetchStages();
            // Don't fetch the picker for a level we don't have.
            if (levelId) refetchOptions();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (isStagesPending || (Boolean(levelId) && isOptionsPending)) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner size={48} />
      </div>
    );
  }

  if (!level) {
    return (
      <div className="flex h-40 items-center justify-center rounded-ml border border-primary-100 bg-primary-bg px-4 text-center text-[0.875rem] text-neutrals-700">
        No levels are set up yet.
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <Text scale="highlight" className="text-neutrals-800">
          Curriculum picker as shown on “New scheme of work” for {level.name}
        </Text>

        <MiniSelector
          items={levels.map((item) => ({
            value: item.id,
            label: item.name,
          }))}
          value={levelId}
          onValueChange={(value) =>
            setSelectedLevelId(typeof value === "string" ? value : null)
          }
        />
      </div>

      <div className="flex flex-col gap-3">
        {options.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-ml border border-primary-100 bg-primary-bg px-4 text-center text-[0.875rem] text-neutrals-700">
            No curricula apply to {level.name} yet.
          </div>
        ) : (
          options.map((option) => {
            const item = option.curriculum;
            const isOverride = option.match === "level";

            return (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-ml border border-grays-borders bg-white p-4"
              >
                {option.is_effective_primary ? (
                  <RecordCircle
                    aria-hidden="true"
                    variant="Bulk"
                    size={20}
                    className="shrink-0 text-primary"
                  />
                ) : (
                  <StopCircle
                    aria-hidden="true"
                    variant="Outline"
                    size={20}
                    className="shrink-0 text-neutrals-300"
                  />
                )}

                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Text
                      scale="contentMobile"
                      weight="standard"
                      className="text-neutrals-900"
                    >
                      {item.name}
                    </Text>

                    {option.is_effective_primary && (
                      <span className="flex items-center gap-1 text-[0.75rem] text-success-200">
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-success-200"
                        />
                        Default
                      </span>
                    )}
                  </div>

                  <Text scale="captionMobile" className="text-neutrals-600">
                    {isOverride ? "Level override" : "Stage"} ·{" "}
                    {isOverride ? level.name : level.stageName}
                    {option.is_primary && (
                      <>
                        {" · "}
                        <span className="text-success-200">
                          {isOverride ? "Primary" : "Primary for the stage"}
                        </span>
                      </>
                    )}
                  </Text>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
