"use client";

import { useMemo, useState, type ReactNode } from "react";
import { AddSquare, DocumentUpload } from "iconsax-reactjs";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";

import { Spinner } from "@/components/animations";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import type {
  SyllabusObjective,
  SyllabusTopicNode,
} from "@/features/curricula/types/api/syllabus-topic";

import TopicRow from "./topic-row";

const PILL_CLASS =
  "border-transparent! bg-white! text-primary-800! hover:bg-white!";

function EmptyBar({ children }: { children: ReactNode }) {
  return (
    <div className="p-2">
      <div className="flex h-10 items-center justify-center rounded-m bg-white text-[0.75rem] text-neutrals-700">
        {children}
      </div>
    </div>
  );
}

interface Props {
  topics: SyllabusTopicNode[];
  hasVersion: boolean;
  editable: boolean;
  isPending: boolean;
  isError: boolean;
  isRefetching: boolean;
  onRetry: () => void;
  onReorder: (from: number, to: number) => void;
  onReorderObjectives: (topicId: string, from: number, to: number) => void;
  onDelete: (id: string) => void;
  onImport: () => void;
  onAddTopic: () => void;
  onAddSubtopic: (topic: SyllabusTopicNode) => void;
  onAddObjective: (topic: SyllabusTopicNode) => void;
  onEditObjective: (
    topic: SyllabusTopicNode,
    objective: SyllabusObjective
  ) => void;
  onDeleteObjective: (
    topic: SyllabusTopicNode,
    objective: SyllabusObjective
  ) => void;
  onLinkStandard: (
    topic: SyllabusTopicNode,
    objective: SyllabusObjective
  ) => void;
  /** Returns false when the nest was rejected, so the list can be restored. */
  onNestSubtopic: (topicId: string, parentId: string) => boolean;
  onEditTopic: (topic: SyllabusTopicNode) => void;
  onManagePrerequisites: (topic: SyllabusTopicNode) => void;
}

/** Right-hand card listing the topics of the selected version. */
export default function TopicsPanel({
  topics,
  hasVersion,
  editable,
  isPending,
  isError,
  isRefetching,
  onRetry,
  onReorder,
  onReorderObjectives,
  onDelete,
  onImport,
  onAddTopic,
  onAddSubtopic,
  onAddObjective,
  onEditObjective,
  onDeleteObjective,
  onLinkStandard,
  onNestSubtopic,
  onEditTopic,
  onManagePrerequisites,
}: Props) {
  // Bumped when a drop is rejected: dnd-kit moves rows in the DOM while
  // dragging, and unchanged keys would keep that order after the drop.
  const [listKey, setListKey] = useState(0);

  const totals = useMemo(
    () =>
      topics.reduce(
        (accumulator, topic) => ({
          subtopics: accumulator.subtopics + topic.subtopics.length,
          objectives:
            accumulator.objectives +
            topic.objectives.length +
            topic.subtopics.reduce(
              (count, subtopic) => count + subtopic.objectives.length,
              0
            ),
        }),
        { subtopics: 0, objectives: 0 }
      ),
    [topics]
  );

  const topicCodes = useMemo(() => {
    const codes = new Map<string, string | null>();

    const walk = (list: SyllabusTopicNode[]) => {
      for (const topic of list) {
        codes.set(topic.id, topic.code);
        walk(topic.subtopics);
      }
    };

    walk(topics);
    return codes;
  }, [topics]);

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-ml border border-primary-100 bg-primary-bg">
      <div className="flex flex-col gap-3 border-b border-primary-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <Text weight="accent" scale="caption" className="text-neutrals-900">
          {topics.length} topics · {totals.subtopics} subtopics ·{" "}
          {totals.objectives} objectives
        </Text>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!hasVersion || !editable}
            onClick={onImport}
            className={PILL_CLASS}
          >
            
              <DocumentUpload variant="Bulk" size={16} />
            
            Import
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!hasVersion || !editable}
            onClick={onAddTopic}
            className={PILL_CLASS}
          >
            
              <AddSquare variant="Bulk" size={16} />
            
            Topic
          </Button>
        </div>
      </div>

      {/* white strip between the header and the list */}
      <div className="h-3 bg-white" aria-hidden="true" />

      {!hasVersion ? (
        <EmptyBar>No version yet</EmptyBar>
      ) : isError ? (
        <div className="flex h-40 flex-col items-center justify-center gap-3 px-4 text-center text-[0.875rem] text-neutrals-700">
          <span>Couldn&apos;t load this version.</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={isRefetching}
            onClick={onRetry}
          >
            Retry
          </Button>
        </div>
      ) : isPending ? (
        <div className="flex h-40 items-center justify-center">
          <Spinner size={48} />
        </div>
      ) : topics.length === 0 ? (
        <EmptyBar>No topic yet</EmptyBar>
      ) : (
        <DragDropProvider
          onDragEnd={({ canceled, operation }) => {
            if (canceled) return;

            const { source } = operation;
            if (!isSortable(source)) return;

            if (operation.target?.type === "subtopic-zone") {
              if (source.type !== "topic") return;

              const parentId = String(operation.target.id).replace(
                "subtopics:",
                ""
              );
              // A rejected nest leaves the drag-reordered DOM behind, so
              // remount the rows to restore the stored order.
              if (!onNestSubtopic(String(source.id), parentId)) {
                setListKey((key) => key + 1);
              }
              return;
            }

            const { index, initialIndex } = source;
            if (index === initialIndex) return;

            if (source.type === "objective") {
              if (source.group == null) return;

              onReorderObjectives(String(source.group), initialIndex, index);
              return;
            }

            onReorder(initialIndex, index);
          }}
        >
          <div key={listKey} className="flex flex-col gap-2 p-2">
            {topics.map((topic, index) => (
              <TopicRow
                key={topic.id}
                topic={topic}
                index={index}
                editable={editable}
                onDelete={onDelete}
                onAddSubtopic={onAddSubtopic}
                onAddObjective={onAddObjective}
                onEditObjective={onEditObjective}
                onDeleteObjective={onDeleteObjective}
                onLinkStandard={onLinkStandard}
                onEditTopic={onEditTopic}
                onManagePrerequisites={onManagePrerequisites}
                topicCodes={topicCodes}
              />
            ))}
          </div>
        </DragDropProvider>
      )}
    </section>
  );
}
