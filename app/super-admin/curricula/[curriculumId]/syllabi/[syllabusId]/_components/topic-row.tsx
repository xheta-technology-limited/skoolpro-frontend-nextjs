"use client";

import { useState, type ReactNode } from "react";
import { Add, ArrowRight2, Edit, Link2, Trash } from "iconsax-reactjs";
import { useDroppable } from "@dnd-kit/react";
import { CollisionPriority } from "@dnd-kit/abstract";
import { useSortable } from "@dnd-kit/react/sortable";

import { Text } from "@/components/ui";
import type { SyllabusTopicNode } from "@/features/curricula/types/api/syllabus-topic";
import { cn } from "@/lib/utils";

import TopicActionsMenu from "./topic-actions-menu";

type ObjectiveNode = SyllabusTopicNode["objectives"][number];

/** 6-dot drag handle; iconsax has no matching glyph. */
function DragHandle() {
  return (
    <svg
      width="10"
      height="16"
      viewBox="0 0 10 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="2.5" cy="2.5" r="1.2" />
      <circle cx="7.5" cy="2.5" r="1.2" />
      <circle cx="2.5" cy="8" r="1.2" />
      <circle cx="7.5" cy="8" r="1.2" />
      <circle cx="2.5" cy="13.5" r="1.2" />
      <circle cx="7.5" cy="13.5" r="1.2" />
    </svg>
  );
}

function TopicChip({ code }: { code: string | null }) {
  if (!code) return null;

  return (
    <span className="flex h-7 min-w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary-100 px-1.5 text-[0.75rem] font-medium text-neutrals-900">
      {code}
    </span>
  );
}

/**
 * Drop target under a childless topic. Dropping another topic here nests it as
 * a subtopic (the server rejects topics that already have subtopics).
 */
function SubtopicDropZone({ topicId }: { topicId: string }) {
  const { ref, isDropTarget } = useDroppable({
    id: `subtopics:${topicId}`,
    type: "subtopic-zone",
    accept: "topic",
    collisionPriority: CollisionPriority.High,
  });

  return (
    <div
      ref={ref}
      className={cn(
        "mx-4 my-2 rounded-m border border-dashed px-3 py-2 text-center text-[0.75rem] transition-colors",
        isDropTarget
          ? "border-primary-400 bg-primary-bg text-primary-700"
          : "border-neutrals-200 text-neutrals-500"
      )}
    >
      No subtopics — drop a topic here to make it a subtopic
    </div>
  );
}

function TopicMeta({
  topic,
  topicCodes,
}: {
  topic: SyllabusTopicNode;
  topicCodes: Map<string, string | null>;
}) {
  const prerequisites = topic.prerequisite_ids
    .map((id) => topicCodes.get(id))
    .filter((code): code is string => Boolean(code));

  return (
    <div className="flex shrink-0 items-center gap-3 whitespace-nowrap text-[0.75rem] text-neutrals-600">
      {topic.suggested_term_index != null && (
        <span>Term {topic.suggested_term_index}</span>
      )}
      {topic.suggested_periods != null && (
        <span>
          {topic.suggested_periods}{" "}
          {topic.suggested_periods === 1 ? "Period" : "Periods"}
        </span>
      )}
      <span>{topic.objectives.length} Obj</span>
      {prerequisites.length > 0 && (
        <span className="rounded-full border border-dashed border-slate-300 bg-white px-2 py-0.5 text-[0.6875rem] font-semibold text-slate-500">
          needs {prerequisites.join(", ")}
        </span>
      )}
    </div>
  );
}

interface ActionButtonProps {
  label: string;
  disabled: boolean;
  /** The grey "+" square; Prerequisite has none in the design. */
  withIcon?: boolean;
  onClick?: () => void;
}

function ActionButton({
  label,
  disabled,
  withIcon = true,
  onClick,
}: ActionButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex items-center gap-1.5 whitespace-nowrap text-[0.75rem] text-neutrals-800 transition-colors hover:text-neutrals-1000 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {withIcon && (
        <span className="flex size-4 items-center justify-center rounded-[4px] bg-neutrals-300">
          <Add size={10} color="white" />
        </span>
      )}
      {label}
    </button>
  );
}

interface IconActionProps {
  label: string;
  disabled: boolean;
  onClick?: () => void;
  danger?: boolean;
  children: ReactNode;
}

function IconAction({
  label,
  disabled,
  onClick,
  danger = false,
  children,
}: IconActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`text-neutrals-700 transition-colors ${
        disabled
          ? "cursor-not-allowed opacity-40"
          : `cursor-pointer ${danger ? "hover:text-error-200" : "hover:text-neutrals-1000"}`
      }`}
    >
      {children}
    </button>
  );
}

function DeleteButton({
  label,
  disabled,
  onDelete,
}: {
  label: string;
  disabled: boolean;
  onDelete: () => void;
}) {
  return (
    <IconAction
      label={`Delete ${label}`}
      disabled={disabled}
      onClick={onDelete}
      danger
    >
      <Trash variant="Bulk" size={20} />
    </IconAction>
  );
}

/** Objective line under an expanded topic. Drag to reorder, edit or remove it. */
function ObjectiveRow({
  objective,
  index,
  group,
  editable,
  onEdit,
  onDelete,
  onLinkStandard,
}: {
  objective: ObjectiveNode;
  index: number;
  group: string;
  editable: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onLinkStandard: () => void;
}) {
  const { ref, handleRef, isDragging } = useSortable({
    id: objective.id,
    index,
    type: "objective",
    // Objectives only reorder inside their own topic. Accepting a cross-topic
    // drop would move the card optimistically while `initialIndex` still
    // belongs to the source topic, so the reorder would be submitted against
    // the wrong one. (`group` exists on the sortable draggable at runtime; the
    // accepted `Draggable` type doesn't declare it.)
    accept: (source) =>
      source.type === "objective" &&
      (source as { group?: unknown }).group === group,
    group,
    disabled: !editable,
  });

  return (
    <div
      ref={ref}
      data-dragging={isDragging}
      className="flex items-center gap-3 px-4 py-1.5 data-[dragging=true]:opacity-60"
    >
      <button
        ref={handleRef}
        type="button"
        disabled={!editable}
        aria-label={`Reorder ${objective.statement}`}
        className={`touch-none text-neutrals-400 ${
          editable ? "cursor-grab" : "cursor-not-allowed opacity-40"
        }`}
      >
        <DragHandle />
      </button>

      <Text
        as="span"
        scale="footnote"
        className="w-24 shrink-0 text-[0.875rem] text-neutrals-900"
      >
        {objective.bloom_level}
      </Text>

      <Text
        as="span"
        scale="footnote"
        className="min-w-0 flex-1 truncate text-neutrals-700"
      >
        {objective.statement}
      </Text>

      {objective.standard_id && (
        <span
          title={objective.standard?.description ?? "Linked standard"}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[6px] bg-primary-bg px-1.5 py-0.5 text-[0.6875rem] font-medium text-primary-700"
        >
          <Link2 size={12} variant="Outline" />
          {objective.standard?.code ?? objective.standard_code}
        </span>
      )}

      <div className="flex shrink-0 items-center gap-2">
        <IconAction
          label="Link a standard"
          disabled={!editable}
          onClick={onLinkStandard}
        >
          <Link2 variant="Bulk" size={20} />
        </IconAction>
        <IconAction
          label="Edit objective"
          disabled={!editable}
          onClick={onEdit}
        >
          <Edit variant="Bulk" size={20} />
        </IconAction>
        <IconAction
          label="Delete objective"
          disabled={!editable}
          onClick={onDelete}
          danger
        >
          <Trash variant="Bulk" size={20} />
        </IconAction>
      </div>
    </div>
  );
}

interface RowProps {
  topic: SyllabusTopicNode;
  editable: boolean;
  onDelete: () => void;
  onAddObjective: (topic: SyllabusTopicNode) => void;
  onEditObjective: (topic: SyllabusTopicNode, objective: ObjectiveNode) => void;
  onDeleteObjective: (
    topic: SyllabusTopicNode,
    objective: ObjectiveNode
  ) => void;
  onLinkStandard: (topic: SyllabusTopicNode, objective: ObjectiveNode) => void;
  onManagePrerequisites: (topic: SyllabusTopicNode) => void;
  topicCodes: Map<string, string | null>;
}

/** Nested subtopic line shown when a parent topic is expanded. */
function SubtopicRow({
  topic,
  editable,
  onDelete,
  onAddObjective,
  onEditObjective,
  onDeleteObjective,
  onLinkStandard,
  onManagePrerequisites,
  topicCodes,
}: RowProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-3">
        <TopicChip code={topic.code} />

        <Text
          className="w-35 shrink-0 truncate font-normal text-[0.875rem] text-neutrals-900"
        >
          {topic.title}
        </Text>

        <TopicMeta topic={topic} topicCodes={topicCodes} />

        <div className="ml-auto flex shrink-0 items-center gap-4">
          <ActionButton
            label="Objective"
            disabled={!editable}
            onClick={() => onAddObjective(topic)}
          />
          <ActionButton
            label="Prerequisite"
            withIcon={false}
            disabled={!editable}
            onClick={() => onManagePrerequisites(topic)}
          />
          <DeleteButton
            label={topic.title}
            disabled={!editable}
            onDelete={onDelete}
          />
        </div>
      </div>

      {topic.objectives.length > 0 && (
        <div className="flex flex-col gap-1">
          {topic.objectives.map((objective, index) => (
            <ObjectiveRow
              key={objective.id}
              objective={objective}
              index={index}
              group={topic.id}
              editable={editable}
              onEdit={() => onEditObjective(topic, objective)}
              onDelete={() => onDeleteObjective(topic, objective)}
              onLinkStandard={() => onLinkStandard(topic, objective)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface Props {
  topic: SyllabusTopicNode;
  index: number;
  editable: boolean;
  onDelete: (id: string) => void;
  onAddSubtopic: (topic: SyllabusTopicNode) => void;
  onAddObjective: (topic: SyllabusTopicNode) => void;
  onEditObjective: (topic: SyllabusTopicNode, objective: ObjectiveNode) => void;
  onDeleteObjective: (
    topic: SyllabusTopicNode,
    objective: ObjectiveNode
  ) => void;
  onLinkStandard: (topic: SyllabusTopicNode, objective: ObjectiveNode) => void;
  onEditTopic: (topic: SyllabusTopicNode) => void;
  onManagePrerequisites: (topic: SyllabusTopicNode) => void;
  topicCodes: Map<string, string | null>;
}

/** One draggable topic row, expandable to its objectives and subtopics. */
export default function TopicRow({
  topic,
  index,
  editable,
  onDelete,
  onAddSubtopic,
  onAddObjective,
  onEditObjective,
  onDeleteObjective,
  onLinkStandard,
  onEditTopic,
  onManagePrerequisites,
  topicCodes,
}: Props) {
  const { ref, handleRef, isDragging } = useSortable({
    id: topic.id,
    index,
    type: "topic",
    accept: "topic",
    disabled: !editable,
  });

  const [expanded, setExpanded] = useState(false);
  const hasSubtopics = topic.subtopics.length > 0;
  const hasObjectives = topic.objectives.length > 0;
  const hasChildren = hasSubtopics || hasObjectives;

  return (
    <div
      ref={ref}
      data-dragging={isDragging}
      className="rounded-m border border-grays-borders bg-white data-[dragging=true]:opacity-60"
    >
      <div className="flex items-center gap-3 px-4 py-2">
        <button
          ref={handleRef}
          type="button"
          disabled={!editable}
          aria-label={`Reorder ${topic.title}`}
          className={`touch-none text-neutrals-400 ${
            editable ? "cursor-grab" : "cursor-not-allowed opacity-40"
          }`}
        >
          <DragHandle />
        </button>

        {hasChildren ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={`${expanded ? "Collapse" : "Expand"} ${topic.title}`}
            onClick={() => setExpanded((value) => !value)}
            className="text-primary-800"
          >
            <ArrowRight2
              variant="Bulk"
              size={12}
              className={`transition-transform ${expanded ? "rotate-90" : ""}`}
            />
          </button>
        ) : (
          <span className="w-3" aria-hidden="true" />
        )}

        <TopicChip code={topic.code} />

        <Text
          as="span"
          weight="accent"
          scale="footnote"
          className="w-35 shrink-0 truncate text-[0.875rem] text-neutrals-900"
        >
          {topic.title}
        </Text>

        <TopicMeta topic={topic} topicCodes={topicCodes} />

        <div className="ml-auto flex shrink-0 items-center gap-4">
          <ActionButton
            label="Subtopic"
            disabled={!editable}
            onClick={() => onAddSubtopic(topic)}
          />
          <ActionButton
            label="Objective"
            disabled={!editable}
            onClick={() => onAddObjective(topic)}
          />
          <ActionButton
            label="Prerequisite"
            withIcon={false}
            disabled={!editable}
            onClick={() => onManagePrerequisites(topic)}
          />
          <TopicActionsMenu
            label={topic.title}
            disabled={!editable}
            onEdit={() => onEditTopic(topic)}
            onDelete={() => onDelete(topic.id)}
          />
        </div>
      </div>

      {!hasChildren && editable && <SubtopicDropZone topicId={topic.id} />}

      {expanded && hasChildren && (
        <div className="flex flex-col border-t border-grays-borders py-1">
          {topic.objectives.map((objective, objectiveIndex) => (
            <ObjectiveRow
              key={objective.id}
              objective={objective}
              index={objectiveIndex}
              group={topic.id}
              editable={editable}
              onEdit={() => onEditObjective(topic, objective)}
              onDelete={() => onDeleteObjective(topic, objective)}
              onLinkStandard={() => onLinkStandard(topic, objective)}
            />
          ))}

          {hasSubtopics && (
            <div className="flex flex-col gap-2 px-4 py-2 pl-12">
              {topic.subtopics.map((subtopic) => (
                <SubtopicRow
                  key={subtopic.id}
                  topic={subtopic}
                  editable={editable}
                  onDelete={() => onDelete(subtopic.id)}
                  onAddObjective={onAddObjective}
                  onEditObjective={onEditObjective}
                  onDeleteObjective={onDeleteObjective}
                  onLinkStandard={onLinkStandard}
                  onManagePrerequisites={onManagePrerequisites}
                  topicCodes={topicCodes}
                />
              ))}
            </div>
          )}

          {!hasSubtopics && editable && (
            <SubtopicDropZone topicId={topic.id} />
          )}
        </div>
      )}
    </div>
  );
}
