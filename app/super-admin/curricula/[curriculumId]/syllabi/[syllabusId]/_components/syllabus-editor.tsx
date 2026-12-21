"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Spinner } from "@/components/animations";
import { DeleteModal } from "@/components/common";
import { Button } from "@/components/ui/custom-button";
import { useDeleteObjective } from "@/features/curricula/api/delete-objective";
import { useDeleteSyllabusVersion } from "@/features/curricula/api/delete-syllabus-version";
import { useDeleteTopic } from "@/features/curricula/api/delete-topic";
import { useGetSyllabus } from "@/features/curricula/api/get-syllabus";
import {
  useGetVersionTree,
  type SyllabusVersionTree,
} from "@/features/curricula/api/get-version-tree";
import { useListSyllabusVersions } from "@/features/curricula/api/list-syllabus-versions";
import { useOpenSyllabusDraft } from "@/features/curricula/api/open-syllabus-draft";
import { syllabusVersionKeys } from "@/features/curricula/api/query-keys";
import { useReorderObjectives } from "@/features/curricula/api/reorder-objectives";
import { useReorderTopics } from "@/features/curricula/api/reorder-topics";
import type {
  SyllabusObjective,
  SyllabusTopicNode,
} from "@/features/curricula/types/api/syllabus-topic";

import DraftBanner from "./draft-banner";
import EmptyVersionBanner from "./empty-version-banner";
import AddObjectiveModal from "./modals/add-objective-modal";
import AddSubtopicModal from "./modals/add-subtopic-modal";
import AddTopicModal from "./modals/add-topic-modal";
import ImportTopicsModal from "./modals/import-topics-modal";
import LinkStandardModal from "./modals/link-standard-modal";
import PrerequisitesModal from "./modals/prerequisites-modal";
import PublishDraftModal from "./modals/publish-draft-modal";
import SyllabusEditorHeader from "./syllabus-editor-header";
import SyllabusHowTo from "./syllabus-how-to";
import TopicsPanel from "./topics-panel";
import VersionsPanel from "./versions-panel";
import { buildVersionEntries } from "./version-entries";

interface Props {
  curriculumId: string;
  syllabusId: string;
}

/** Finds a topic or subtopic anywhere in the tree. */
function findTopic(
  topics: SyllabusTopicNode[],
  id: string
): SyllabusTopicNode | null {
  for (const topic of topics) {
    if (topic.id === id) return topic;

    const match = findTopic(topic.subtopics, id);
    if (match) return match;
  }

  return null;
}

/** Syllabus editor: version history on the left, topics on the right. */
export default function SyllabusEditor({ curriculumId, syllabusId }: Props) {
  const {
    data: syllabus,
    isPending: isSyllabusPending,
    isError: isSyllabusError,
    isRefetching: isSyllabusRefetching,
    refetch: refetchSyllabus,
  } = useGetSyllabus(syllabusId);

  const {
    data: versionList,
    isPending: isVersionsPending,
    isError: isVersionsError,
    isRefetching: isVersionsRefetching,
    refetch: refetchVersions,
  } = useListSyllabusVersions(syllabusId);

  const { mutate: openDraft, isPending: isOpeningDraft } =
    useOpenSyllabusDraft();

  const { mutate: discardDraft, isPending: isDiscardingDraft } =
    useDeleteSyllabusVersion();

  const { mutate: deleteObjective, isPending: isDeletingObjective } =
    useDeleteObjective();

  const { mutate: deleteTopic, isPending: isDeletingTopic } =
    useDeleteTopic();

  const { mutate: reorderObjectives } = useReorderObjectives();
  const { mutate: reorderTopics } = useReorderTopics();
  const queryClient = useQueryClient();

  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null
  );
  const [discardOpen, setDiscardOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [topicModal, setTopicModal] = useState<{
    topic?: SyllabusTopicNode;
  } | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [subtopicParent, setSubtopicParent] =
    useState<SyllabusTopicNode | null>(null);
  const [objectiveTarget, setObjectiveTarget] = useState<{
    topic: SyllabusTopicNode;
    objective?: SyllabusObjective;
  } | null>(null);
  const [objectiveToDelete, setObjectiveToDelete] = useState<{
    topic: SyllabusTopicNode;
    objective: SyllabusObjective;
  } | null>(null);
  const [topicToDelete, setTopicToDelete] =
    useState<SyllabusTopicNode | null>(null);
  const [standardTarget, setStandardTarget] = useState<{
    topic: SyllabusTopicNode;
    objective: SyllabusObjective;
  } | null>(null);
  const [prerequisiteTopic, setPrerequisiteTopic] =
    useState<SyllabusTopicNode | null>(null);
  // Local drag/delete edits, tagged with the version they belong to so they
  // are dropped automatically when another version is opened.
  const [topicsEdit, setTopicsEdit] = useState<{
    versionId: string;
    topics: SyllabusTopicNode[];
  } | null>(null);

  const versions = useMemo(
    () => buildVersionEntries(versionList ?? []),
    [versionList]
  );

  // The API returns the draft first, so it opens by default.
  const activeVersion =
    versions.find((version) => version.id === selectedVersionId) ?? versions[0];

  const {
    data: tree,
    isPending: isTreePending,
    isError: isTreeError,
    isRefetching: isTreeRefetching,
    refetch: refetchTree,
  } = useGetVersionTree(activeVersion?.id);

  // A locally reordered or trimmed list shouldn't leak into the next version.
  const topics =
    topicsEdit && topicsEdit.versionId === activeVersion?.id
      ? topicsEdit.topics
      : tree?.topics ?? [];
  const isEditable = tree?.version.is_editable ?? false;

  const basedOn = useMemo(() => {
    const sourceId = tree?.version.cloned_from_version_id;
    if (!sourceId) return null;

    const source = versionList?.find((version) => version.id === sourceId);
    return source?.version_label ? `v${source.version_label}` : null;
  }, [tree, versionList]);

  function handleReorder(from: number, to: number) {
    if (!activeVersion || !isEditable) return;

    const next = [...topics];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);

    // Show the new order immediately, and drop any local topic snapshot so the
    // refetched tree isn't masked by stale local edits.
    setTopicsEdit(null);
    queryClient.setQueryData<SyllabusVersionTree>(
      syllabusVersionKeys.tree(activeVersion.id),
      (current) => (current ? { ...current, topics: next } : current)
    );

    // Every topic and subtopic must be listed exactly once. Take the server
    // tree as the source of truth (so locally hidden deletes don't cause a
    // `reorder_mismatch`) and only apply the new top-level order.
    const serverTopics = tree?.topics ?? [];
    const localIds = new Set(next.map((topic) => topic.id));
    const arrangement = [
      ...next.flatMap((topic) => {
        const serverTopic = serverTopics.find((item) => item.id === topic.id);
        return serverTopic ? [serverTopic] : [];
      }),
      ...serverTopics.filter((topic) => !localIds.has(topic.id)),
    ];
    const items = arrangement.flatMap((topic, topicIndex) => [
      { id: topic.id, parent_id: null, sequence: topicIndex + 1 },
      ...topic.subtopics.map((subtopic, subtopicIndex) => ({
        id: subtopic.id,
        parent_id: topic.id,
        sequence: subtopicIndex + 1,
      })),
    ]);

    reorderTopics(
      { versionId: activeVersion.id, items },
      {
        onError: () => {
          // Put the server's order back when the reorder is rejected.
          queryClient.invalidateQueries({
            queryKey: syllabusVersionKeys.tree(activeVersion.id),
          });
        },
      }
    );
  }

  function handleNestSubtopic(topicId: string, parentId: string): boolean {
    if (!activeVersion || !isEditable) return false;

    const serverTopics = tree?.topics ?? [];
    const moved = serverTopics.find((topic) => topic.id === topicId);
    const parent = serverTopics.find((topic) => topic.id === parentId);
    if (!moved || !parent || moved.id === parent.id) return false;

    // A topic with subtopics can't become a subtopic (API: topic_has_children).
    if (moved.subtopics.length > 0) {
      toast.error(
        `"${moved.title}" has subtopics, so it cannot become a subtopic itself.`
      );
      return false;
    }

    const next = serverTopics
      .filter((topic) => topic.id !== moved.id)
      .map((topic) =>
        topic.id === parent.id
          ? {
              ...topic,
              subtopics: [
                ...topic.subtopics,
                // Keep the flag in step with the tree until the refetch lands;
                // the delete dialog labels the row by it.
                { ...moved, parent_id: parent.id, is_subtopic: true },
              ],
            }
          : topic
      );

    // Show the new arrangement immediately, and drop any local topic snapshot
    // so the refetched tree isn't masked by stale local edits.
    setTopicsEdit(null);
    queryClient.setQueryData<SyllabusVersionTree>(
      syllabusVersionKeys.tree(activeVersion.id),
      (current) => (current ? { ...current, topics: next } : current)
    );

    const items = next.flatMap((topic, topicIndex) => [
      { id: topic.id, parent_id: null, sequence: topicIndex + 1 },
      ...topic.subtopics.map((subtopic, subtopicIndex) => ({
        id: subtopic.id,
        parent_id: topic.id,
        sequence: subtopicIndex + 1,
      })),
    ]);

    reorderTopics(
      { versionId: activeVersion.id, items },
      {
        onError: () => {
          // Put the server's arrangement back when the move is rejected.
          queryClient.invalidateQueries({
            queryKey: syllabusVersionKeys.tree(activeVersion.id),
          });
        },
      }
    );

    return true;
  }

  function handleReorderObjectives(topicId: string, from: number, to: number) {
    if (!activeVersion || !isEditable) return;

    // Subtopics are curriculum topics too, so the target may be nested.
    const topic =
      topics.find((item) => item.id === topicId) ??
      topics
        .flatMap((item) => item.subtopics)
        .find((item) => item.id === topicId);
    if (!topic) return;

    const nextObjectives = [...topic.objectives];
    const [moved] = nextObjectives.splice(from, 1);
    if (!moved) return;
    nextObjectives.splice(to, 0, moved);

    const withNewObjectives = (item: SyllabusTopicNode) =>
      item.id === topicId ? { ...item, objectives: nextObjectives } : item;

    // Show the new order immediately, and drop any local topic snapshot so the
    // refetched tree isn't masked by stale local edits.
    const nextTopics = topics.map((item) => ({
      ...withNewObjectives(item),
      subtopics: item.subtopics.map(withNewObjectives),
    }));
    setTopicsEdit(null);
    queryClient.setQueryData<SyllabusVersionTree>(
      syllabusVersionKeys.tree(activeVersion.id),
      (current) => (current ? { ...current, topics: nextTopics } : current)
    );

    reorderObjectives(
      { topicId, ids: nextObjectives.map((objective) => objective.id) },
      {
        onError: () => {
          // Put the server's order back when the reorder is rejected.
          queryClient.invalidateQueries({
            queryKey: syllabusVersionKeys.tree(activeVersion.id),
          });
        },
      }
    );
  }

  function handleDeleteObjective(
    topic: SyllabusTopicNode,
    objective: SyllabusObjective
  ) {
    if (!isEditable) return;

    setObjectiveToDelete({ topic, objective });
  }

  function confirmDeleteObjective() {
    if (!objectiveToDelete) return;

    deleteObjective(
      { objectiveId: objectiveToDelete.objective.id },
      {
        onSuccess: () => {
          toast.success("Objective removed");
          setObjectiveToDelete(null);
          // Drop any local snapshot so the refetched tree is shown.
          setTopicsEdit(null);
        },
      }
    );
  }

  function handleDelete(id: string) {
    if (!isEditable) return;

    // The trash sits on top-level topics and on subtopics alike.
    const topic = findTopic(topics, id);
    if (topic) setTopicToDelete(topic);
  }

  function confirmDeleteTopic() {
    if (!topicToDelete) return;

    deleteTopic(
      { topicId: topicToDelete.id },
      {
        onSuccess: () => {
          toast.success("Topic removed");
          setTopicToDelete(null);
          // Drop any local snapshot so the refetched tree is shown.
          setTopicsEdit(null);
        },
      }
    );
  }

  function handleStartDraft() {
    // Archived curricula are read-only; their versions panel is disabled too.
    if (syllabus?.curriculum.is_archived) return;

    openDraft(
      // The server copies the published version, or starts empty when none.
      { syllabusId, data: {} },
      {
        onSuccess: (draft) => {
          toast.success("New draft started");
          setSelectedVersionId(draft.id);
        },
      }
    );
  }

  function handleDiscardDraft() {
    if (!activeVersion || activeVersion.status !== "draft") return;

    discardDraft(
      { versionId: activeVersion.id },
      {
        onSuccess: () => {
          toast.success("Draft discarded");
          setDiscardOpen(false);
          // Falls back to the first remaining version, i.e. the published one.
          setSelectedVersionId(null);
        },
      }
    );
  }

  function handleAddTopic() {
    // Only a draft can be edited; the button is disabled otherwise.
    if (!activeVersion || !isEditable) return;

    setTopicModal({});
  }

  function handleEditTopic(topic: SyllabusTopicNode) {
    if (!isEditable) return;

    setTopicModal({ topic });
  }

  function handleImport() {
    if (!activeVersion || !isEditable) return;

    setImportOpen(true);
  }

  function handleAddSubtopic(topic: SyllabusTopicNode) {
    if (!isEditable) return;

    setSubtopicParent(topic);
  }

  function handleAddObjective(topic: SyllabusTopicNode) {
    if (!isEditable) return;

    setObjectiveTarget({ topic });
  }

  function handleEditObjective(
    topic: SyllabusTopicNode,
    objective: SyllabusObjective
  ) {
    if (!isEditable) return;

    setObjectiveTarget({ topic, objective });
  }

  function handleManagePrerequisites(topic: SyllabusTopicNode) {
    if (!isEditable) return;

    setPrerequisiteTopic(topic);
  }

  function handleLinkStandard(
    topic: SyllabusTopicNode,
    objective: SyllabusObjective
  ) {
    if (!isEditable) return;

    setStandardTarget({ topic, objective });
  }

  if (isSyllabusError) {
    return (
      <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-ml bg-white px-4 text-center text-[0.875rem] text-neutrals-700">
        <span>Couldn&apos;t load this syllabus.</span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={isSyllabusRefetching}
          onClick={() => refetchSyllabus()}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (isSyllabusPending || !syllabus) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner size={48} />
      </div>
    );
  }

  const backHref = `/super-admin/curricula/${
    syllabus.curriculum_id || curriculumId
  }?tab=syllabus`;

  // Coverage is an audit of what is live, so it follows the published version.
  // A syllabus that has never been published still gets the draft's coverage.
  const coverageVersion = syllabus.current_version ?? syllabus.draft_version;
  const coverageHref = coverageVersion
    ? `/super-admin/curricula/${
        syllabus.curriculum_id || curriculumId
      }/syllabi/${syllabusId}/coverage/${coverageVersion.id}`
    : undefined;

  return (
    <div className="flex w-full flex-col gap-6">
      <SyllabusEditorHeader
        title={`${syllabus.curriculum.name} – ${syllabus.display_title} Syllabus`}
        backHref={backHref}
        coverageHref={coverageHref}
      />

      <div className="flex flex-col gap-6 rounded-ml bg-white p-4 sm:p-6">
      <SyllabusHowTo />

      {!isVersionsPending && !isVersionsError && versions.length === 0 && (
        <EmptyVersionBanner
          subjectName={syllabus.subject.name}
          levelName={syllabus.education_level.name}
          isArchived={syllabus.curriculum.is_archived}
          onStartDraft={handleStartDraft}
          isStartingDraft={isOpeningDraft}
        />
      )}

      {!isVersionsPending &&
        !isVersionsError &&
        activeVersion?.status === "draft" && (
          <DraftBanner
            basedOn={basedOn}
            changeNotes={tree?.version.change_notes}
            onDiscard={() => setDiscardOpen(true)}
            isDiscarding={isDiscardingDraft}
            onPublish={() => setPublishOpen(true)}
          />
        )}

      {isVersionsError ? (
        <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-ml border border-grays-borders bg-white px-4 text-center text-[0.875rem] text-neutrals-700">
          <span>Couldn&apos;t load the versions.</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={isVersionsRefetching}
            onClick={() => refetchVersions()}
          >
            Retry
          </Button>
        </div>
      ) : isVersionsPending ? (
        <div className="flex h-40 items-center justify-center rounded-ml border border-grays-borders bg-white">
          <Spinner size={48} />
        </div>
      ) : (
        <div className="flex flex-col items-start gap-4 lg:flex-row">
          <VersionsPanel
            versions={versions}
            selectedId={activeVersion?.id}
            onSelect={setSelectedVersionId}
            onStartDraft={handleStartDraft}
            isStartingDraft={isOpeningDraft}
            disabled={syllabus.curriculum.is_archived}
          />

          <TopicsPanel
            topics={topics}
            hasVersion={Boolean(activeVersion)}
            editable={isEditable}
            isPending={isTreePending}
            isError={isTreeError}
            isRefetching={isTreeRefetching}
            onRetry={() => refetchTree()}
            onReorder={handleReorder}
            onReorderObjectives={handleReorderObjectives}
            onDelete={handleDelete}
            onImport={handleImport}
            onAddTopic={handleAddTopic}
            onAddSubtopic={handleAddSubtopic}
            onAddObjective={handleAddObjective}
            onEditObjective={handleEditObjective}
            onDeleteObjective={handleDeleteObjective}
            onLinkStandard={handleLinkStandard}
            onNestSubtopic={handleNestSubtopic}
            onEditTopic={handleEditTopic}
            onManagePrerequisites={handleManagePrerequisites}
          />
        </div>
      )}
      </div>

      <DeleteModal
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        onConfirm={handleDiscardDraft}
        title="Discard this draft?"
        description="Every topic and objective in this draft will be deleted. The published version stays live for teachers. This cannot be undone."
        confirmText="Yes, discard"
        cancelText="No, keep it"
        loading={isDiscardingDraft}
      />

      <DeleteModal
        open={Boolean(objectiveToDelete)}
        onOpenChange={(open) => {
          if (!open) setObjectiveToDelete(null);
        }}
        onConfirm={confirmDeleteObjective}
        title="Remove this objective?"
        description={
          objectiveToDelete
            ? `“${objectiveToDelete.objective.statement}” will be removed and the rest on this topic renumbered. This cannot be undone.`
            : ""
        }
        confirmText="Yes, remove"
        cancelText="No, keep it"
        loading={isDeletingObjective}
      />

      <DeleteModal
        open={Boolean(topicToDelete)}
        onOpenChange={(open) => {
          if (!open) setTopicToDelete(null);
        }}
        onConfirm={confirmDeleteTopic}
        title={
          topicToDelete?.is_subtopic
            ? "Remove this subtopic?"
            : "Remove this topic?"
        }
        description={
          topicToDelete
            ? `“${topicToDelete.title}”${
                topicToDelete.subtopics.length > 0
                  ? ` and its ${topicToDelete.subtopics.length} subtopic${
                      topicToDelete.subtopics.length === 1 ? "" : "s"
                    }`
                  : ""
              } will be deleted with every objective under it. Siblings are renumbered. This cannot be undone.`
            : ""
        }
        confirmText="Yes, remove"
        cancelText="No, keep it"
        loading={isDeletingTopic}
      />

      {activeVersion?.status === "draft" && (
        <PublishDraftModal
          open={publishOpen}
          onOpenChange={setPublishOpen}
          versionId={activeVersion.id}
          description={`${syllabus.subject.name} — ${syllabus.education_level.name}. Teachers will use it for new schemes and lesson plans.`}
          publishedVersion={
            versionList?.find((version) => version.status === "published") ??
            null
          }
          topicsCount={
            versionList?.find((version) => version.id === activeVersion.id)
              ?.topics_count ?? 0
          }
          isArchived={syllabus.curriculum.is_archived}
          onPublished={(version) => {
            setSelectedVersionId(version.id);
            setTopicsEdit(null);
          }}
        />
      )}

      {activeVersion && topicModal && (
        <AddTopicModal
          key={topicModal.topic?.id ?? "add-topic"}
          open
          onOpenChange={(open) => {
            if (!open) setTopicModal(null);
          }}
          versionId={activeVersion.id}
          topic={topicModal.topic}
        />
      )}

      {activeVersion && (
        <ImportTopicsModal
          open={importOpen}
          onOpenChange={setImportOpen}
          versionId={activeVersion.id}
        />
      )}

      {activeVersion && subtopicParent && (
        <AddSubtopicModal
          open={Boolean(subtopicParent)}
          onOpenChange={(open) => {
            if (!open) setSubtopicParent(null);
          }}
          versionId={activeVersion.id}
          parent={subtopicParent}
        />
      )}

      {objectiveTarget && (
        <AddObjectiveModal
          key={objectiveTarget.objective?.id ?? objectiveTarget.topic.id}
          open
          onOpenChange={(open) => {
            if (!open) setObjectiveTarget(null);
          }}
          topic={objectiveTarget.topic}
          subjectId={syllabus.subject_id}
          objective={objectiveTarget.objective}
        />
      )}

      {standardTarget && (
        <LinkStandardModal
          key={standardTarget.objective.id}
          open
          onOpenChange={(open) => {
            if (!open) setStandardTarget(null);
          }}
          objective={standardTarget.objective}
          subjectId={syllabus.subject_id}
          subjectName={syllabus.subject.name}
        />
      )}

      {prerequisiteTopic && (
        <PrerequisitesModal
          open={Boolean(prerequisiteTopic)}
          onOpenChange={(open) => {
            if (!open) setPrerequisiteTopic(null);
          }}
          topic={prerequisiteTopic}
          topics={topics}
        />
      )}
    </div>
  );
}
