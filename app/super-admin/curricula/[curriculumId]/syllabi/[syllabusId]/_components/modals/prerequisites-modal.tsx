"use client";

import { useState } from "react";
import { toast } from "sonner";

import FormModal from "@/components/ui/form-modal";
import ModalActions from "@/app/super-admin/curricula/_components/modal-actions";
import { useReplacePrerequisites } from "@/features/curricula/api/replace-prerequisites";
import type { SyllabusTopicNode } from "@/features/curricula/types/api/syllabus-topic";

function flattenTopics(topics: SyllabusTopicNode[]): SyllabusTopicNode[] {
  return topics.flatMap((topic) => [topic, ...flattenTopics(topic.subtopics)]);
}

function topicLabel(topic: SyllabusTopicNode) {
  return topic.code ? `${topic.code} ${topic.title}` : topic.title;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: SyllabusTopicNode;
  topics: SyllabusTopicNode[];
}

/** Pick the topics pupils should have covered before this one. */
export default function PrerequisitesModal({
  open,
  onOpenChange,
  topic,
  topics,
}: Props) {
  const { mutate: replacePrerequisites, isPending } = useReplacePrerequisites();

  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(topic.prerequisite_ids)
  );

  // A topic can't require itself, its own subtopics, or (for a subtopic) its
  // parent — the API rejects those as self/cycles.
  const excluded = new Set<string>([
    topic.id,
    ...topic.subtopics.map((subtopic) => subtopic.id),
  ]);
  if (topic.parent_id) excluded.add(topic.parent_id);

  const options = flattenTopics(topics).filter(
    (candidate) => !excluded.has(candidate.id)
  );

  function toggle(id: string) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleSave() {
    replacePrerequisites(
      { topicId: topic.id, data: { topic_ids: [...selected] } },
      {
        onSuccess: () => {
          toast.success("Prerequisites saved");
          onOpenChange(false);
        },
      }
    );
  }

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Prerequisites · ${topicLabel(topic)}`}
      description="Topics pupils should have covered first."
      maxWidth="max-w-110"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
        className="flex w-full flex-col gap-5"
      >
        {options.length === 0 ? (
          <div className="flex min-h-24 items-center justify-center rounded-ml border border-grays-borders bg-white px-4 text-center text-[0.8125rem] text-neutrals-700">
            No other topics in this version.
          </div>
        ) : (
          <div className="flex max-h-[26rem] flex-col gap-2 overflow-y-auto pr-1">
            {options.map((candidate) => (
              <label
                key={candidate.id}
                className="flex cursor-pointer items-center gap-3 rounded-[8px] border border-grays-borders bg-white px-3 py-2"
              >
                <input
                  type="checkbox"
                  checked={selected.has(candidate.id)}
                  onChange={() => toggle(candidate.id)}
                  className="size-4 cursor-pointer rounded accent-primary"
                />
                <span className="text-[0.875rem] text-neutrals-800">
                  {topicLabel(candidate)}
                </span>
              </label>
            ))}
          </div>
        )}

        <ModalActions
          submitLabel="Save"
          onCancel={() => onOpenChange(false)}
          loading={isPending}
        />
      </form>
    </FormModal>
  );
}
