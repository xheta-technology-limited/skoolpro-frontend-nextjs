"use client";

import { useState } from "react";
import { ArrowLeft } from "iconsax-reactjs";

import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { useArchiveCurriculum } from "@/features/curricula/api/archive-curriculum";
import { useUnarchiveCurriculum } from "@/features/curricula/api/unarchive-curriculum";
import { Curriculum } from "@/features/curricula/types/api/curriculum";
import { useProgressRouter } from "@/features/page-loader";

import CloneCurriculumModal from "./modals/clone-curriculum-modal";
import EditCurriculumModal from "./modals/edit-curriculum-modal";

const BACK_URL = "/super-admin/curricula";

interface Props {
  curriculum?: Curriculum;
  isLoading?: boolean;
}

/** Back link, curriculum title and the Clone / Edit / Archive actions. */
export default function CurriculumDetailHeader({ curriculum, isLoading }: Props) {
  const router = useProgressRouter();
  const [cloneOpen, setCloneOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const { mutate: archive, isPending: isArchiving } = useArchiveCurriculum();
  const { mutate: unarchive, isPending: isUnarchiving } =
    useUnarchiveCurriculum();

  const isArchived = curriculum?.is_archived ?? false;
  const isTogglingArchive = isArchiving || isUnarchiving;

  const handleArchiveToggle = () => {
    if (!curriculum || isTogglingArchive) {
      return;
    }

    const variables = { curriculumId: curriculum.id };

    if (isArchived) {
      unarchive(variables);
      return;
    }

    archive(variables);
  };

  return (
    <>
      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => router.replace(BACK_URL)}
          className="flex cursor-pointer items-center gap-3"
        >
          <ArrowLeft variant="Bulk" size={24} className="text-neutrals-900" />

          {isLoading ? (
            <span className="h-5 w-52 animate-pulse rounded bg-neutrals-100" />
          ) : (
            <Text
              weight="accent"
              scale="feature"
              className="text-neutrals-900"
            >
              {curriculum?.name ?? ""}
            </Text>
          )}
        </button>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={!curriculum}
            onClick={() => setCloneOpen(true)}
          >
            Clone
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={!curriculum || isArchived}
            onClick={() => setEditOpen(true)}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="md"
            loading={isTogglingArchive}
            disabled={!curriculum || isTogglingArchive}
            onClick={handleArchiveToggle}
            className={
              isArchived
                ? undefined
                : "border-error-200! text-error-200! hover:bg-error-200/5"
            }
          >
            {isArchived ? "Unarchive" : "Archive"}
          </Button>
        </div>
      </div>

      {curriculum && (
        <>
          <CloneCurriculumModal
            open={cloneOpen}
            onOpenChange={setCloneOpen}
            curriculum={curriculum}
          />
          <EditCurriculumModal
            open={editOpen}
            onOpenChange={setEditOpen}
            curriculum={curriculum}
          />
        </>
      )}
    </>
  );
}
