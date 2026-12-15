"use client";

import { Fragment, useMemo, useState } from "react";
import { AddSquare, ArrowRight3 } from "iconsax-reactjs";
import { toast } from "sonner";

import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { Spinner } from "@/components/animations";
import { DeleteModal, MiniSelector } from "@/components/common";
import {
  RecordTableEmpty,
  RecordTableFrame,
  RecordTableHeader,
  RecordTableRow,
} from "@/components/common/record-table-section/record-table-frame";
import { Button } from "@/components/ui/custom-button";
import { useDeleteSyllabus } from "@/features/curricula/api/delete-syllabus";
import { useListSyllabi } from "@/features/curricula/api/list-syllabi";
import { Syllabus } from "@/features/curricula/types/api/syllabus";
import { useProgressRouter } from "@/features/page-loader";
import { ApiError } from "@/lib/api";

import AddSyllabusModal from "./modals/add-syllabus-modal";
import RenameSyllabusModal from "./modals/rename-syllabus-modal";
import SyllabusActionsMenu from "./syllabus-actions-menu";

const ALL = "all";

const COLUMNS = ["Syllabus", "Level", "Published", "Draft", "Topics", "Action"];

/** Syllabus / Level / Published / Draft / Topics / a fixed track for the action. */
const GRID_TEMPLATE =
  "minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr) minmax(0,0.9fr) minmax(0,0.6fr) 210px";

/** Published version label, e.g. "V-1.2"; null when nothing is published. */
function publishedLabel(syllabus: Syllabus): string | null {
  const versionLabel = syllabus.current_version?.version_label;

  return versionLabel ? `V-${versionLabel}` : null;
}

type SyllabusGroup = {
  levelId: string;
  levelName: string;
  syllabi: Syllabus[];
};

/** Syllabus tab: level/subject filters and the grouped syllabus table. */
export default function SyllabiTab({
  curriculumId,
  readOnly = false,
}: {
  curriculumId: string;
  readOnly?: boolean;
}) {
  const [levelId, setLevelId] = useState(ALL);
  const [subjectId, setSubjectId] = useState(ALL);
  const [addOpen, setAddOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Syllabus | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Syllabus | null>(null);
  const router = useProgressRouter();

  const {
    data,
    isPending,
    isError,
    isRefetching,
    refetch,
  } = useListSyllabi(curriculumId);

  const { mutate: deleteSyllabus, isPending: isDeletingSyllabus } =
    useDeleteSyllabus();

  const deleteSession = useModalSession();

  const syllabi = useMemo(() => data ?? [], [data]);

  const handleDeleteSyllabus = () => {
    if (!deleteTarget) return;

    const token = deleteSession.start();

    deleteSyllabus(
      { syllabusId: deleteTarget.id },
      {
        onSuccess: () => {
          toast.success("Syllabus deleted");

          // Don't close a confirmation the user reopened for another syllabus.
          if (deleteSession.isCurrent(token)) setDeleteTarget(null);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't delete the syllabus. Please try again.");
          }
        },
      }
    );
  };

  const levelOptions = useMemo(() => {
    const seen = new Map<string, string>();
    syllabi.forEach((syllabus) =>
      seen.set(syllabus.education_level_id, syllabus.education_level.name)
    );

    return [
      { value: ALL, label: "All level" },
      ...Array.from(seen, ([value, label]) => ({ value, label })),
    ];
  }, [syllabi]);

  const subjectOptions = useMemo(() => {
    const seen = new Map<string, string>();
    syllabi.forEach((syllabus) =>
      seen.set(syllabus.subject_id, syllabus.subject.name)
    );

    return [
      { value: ALL, label: "All subject" },
      ...Array.from(seen, ([value, label]) => ({ value, label })),
    ];
  }, [syllabi]);

  const isFiltered = levelId !== ALL || subjectId !== ALL;

  // The API already orders by level then subject name, so grouping keeps
  // that order without re-sorting.
  const groups = useMemo(() => {
    const grouped = new Map<string, SyllabusGroup>();

    syllabi
      .filter(
        (syllabus) =>
          (levelId === ALL || syllabus.education_level_id === levelId) &&
          (subjectId === ALL || syllabus.subject_id === subjectId)
      )
      .forEach((syllabus) => {
        const group = grouped.get(syllabus.education_level_id);

        if (group) {
          group.syllabi.push(syllabus);
          return;
        }

        grouped.set(syllabus.education_level_id, {
          levelId: syllabus.education_level_id,
          levelName: syllabus.education_level.name,
          syllabi: [syllabus],
        });
      });

    return Array.from(grouped.values());
  }, [syllabi, levelId, subjectId]);

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <MiniSelector
            items={levelOptions}
            defaultValue={ALL}
            onValueChange={(value) =>
              setLevelId(typeof value === "string" ? value : ALL)
            }
          />
          <MiniSelector
            items={subjectOptions}
            defaultValue={ALL}
            onValueChange={(value) =>
              setSubjectId(typeof value === "string" ? value : ALL)
            }
          />
        </div>

        <Button
          type="button"
          leftIcon={<AddSquare variant="Bulk" size={20} />}
          disabled={readOnly}
          onClick={() => setAddOpen(true)}
        >
          Add syllabus
        </Button>
      </div>

      <RecordTableFrame className="mt-6">
        <RecordTableHeader columns={COLUMNS} gridTemplate={GRID_TEMPLATE} />

        {isError ? (
          <RecordTableEmpty className="flex-col justify-center gap-3 py-10 text-center">
            <span className="text-[0.875rem] text-neutrals-700">
              Couldn&apos;t load these syllabi.
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={isRefetching}
              onClick={() => refetch()}
            >
              Retry
            </Button>
          </RecordTableEmpty>
        ) : isPending ? (
          <RecordTableEmpty className="justify-center py-10">
            <Spinner size={48} />
          </RecordTableEmpty>
        ) : groups.length === 0 ? (
          <RecordTableEmpty className="justify-center py-10 text-center">
            <span className="text-[0.875rem] text-neutrals-700">
              {isFiltered
                ? "No syllabi match your search or filters."
                : "No syllabi yet."}
            </span>
          </RecordTableEmpty>
        ) : (
          groups.map((group, groupIndex) =>
            <Fragment key={group.levelId}>
              <RecordTableRow variant="section">
                <span className="min-w-0 truncate text-[13px] font-semibold text-neutrals-900">
                  {group.levelName}
                </span>
              </RecordTableRow>

              {group.syllabi.map((syllabus, syllabusIndex) => {
                const published = publishedLabel(syllabus);
                const isLast =
                  groupIndex === groups.length - 1 &&
                  syllabusIndex === group.syllabi.length - 1;

                return (
                  <RecordTableRow
                    key={syllabus.id}
                    gridTemplate={GRID_TEMPLATE}
                    isLast={isLast}
                  >
                    <div className="min-w-0 truncate pr-2 text-[13px] font-medium text-neutrals-900">
                      {syllabus.display_title}
                    </div>
                    <div className="min-w-0 truncate pr-2 text-[13px] text-neutrals-900">
                      {syllabus.education_level.name}
                    </div>
                    <div className="min-w-0 truncate pr-2 text-[13px]">
                      {published ? (
                        <span className="text-success-200">{published}</span>
                      ) : (
                        <span className="text-neutrals-500">
                          Not published
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 truncate pr-2 text-[13px]">
                      {syllabus.draft_version ? (
                        <span className="text-warning-200">Draft open</span>
                      ) : (
                        "-"
                      )}
                    </div>
                    <div className="min-w-0 truncate pr-2 text-[13px] text-neutrals-900">
                      {syllabus.draft_version?.topics_count ??
                        syllabus.current_version?.topics_count ??
                        "-"}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/super-admin/curricula/${curriculumId}/syllabi/${syllabus.id}`
                          )
                        }
                        className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-[#F0EBFB] px-2 py-1 text-[0.75rem] text-neutrals-800"
                      >
                        Edit syllabus
                        <ArrowRight3 variant="Bulk" size={12} />
                      </button>
                      {!readOnly && (
                        <SyllabusActionsMenu
                          label={syllabus.display_title}
                          // Only allowed until a version is published.
                          canDelete={!syllabus.current_version}
                          onRename={() => setRenameTarget(syllabus)}
                          onDelete={() => setDeleteTarget(syllabus)}
                        />
                      )}
                    </div>
                  </RecordTableRow>
                );
              })}
            </Fragment>
          )
        )}
      </RecordTableFrame>

      <AddSyllabusModal
        open={addOpen}
        onOpenChange={setAddOpen}
        curriculumId={curriculumId}
      />

      {renameTarget && (
        <RenameSyllabusModal
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setRenameTarget(null);
          }}
          syllabus={renameTarget}
        />
      )}

      <DeleteModal
        open={Boolean(deleteTarget)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            deleteSession.invalidate();
            setDeleteTarget(null);
          }
        }}
        onConfirm={handleDeleteSyllabus}
        title="Delete this syllabus?"
        description={
          deleteTarget
            ? `“${deleteTarget.display_title}” will be removed. This is only possible while the syllabus has no published version.`
            : ""
        }
        confirmText="Yes, delete"
        cancelText="No, keep it"
        loading={isDeletingSyllabus}
      />
    </>
  );
}
