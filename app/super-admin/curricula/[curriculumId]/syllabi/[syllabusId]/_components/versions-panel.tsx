import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import type { SyllabusVersionEntry } from "@/features/curricula/types/syllabus-editor";

import VersionItem from "./version-item";

interface Props {
  versions: SyllabusVersionEntry[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onStartDraft?: () => void;
  isStartingDraft?: boolean;
  /** True when the curriculum is archived, so no draft can be opened. */
  disabled?: boolean;
}

/** Left-hand list of every version of a syllabus. */
export default function VersionsPanel({
  versions,
  selectedId,
  onSelect,
  onStartDraft,
  isStartingDraft,
  disabled = false,
}: Props) {
  const hasDraft = versions.some((version) => version.status === "draft");

  return (
    <section className="w-full shrink-0 overflow-hidden rounded-ml border border-primary-100 bg-primary-bg lg:w-60">
      <Text
        weight="accent"
        scale="caption"
        className="border-b border-primary-100 px-4 py-3 text-neutrals-900"
      >
        Versions
      </Text>

      {/* white strip */}
      <div className="h-3 bg-white" aria-hidden="true" />

      <div className="flex flex-col gap-2 p-2">
        {versions.length === 0 ? (
          <div className="rounded-m border border-primary-100 bg-white p-3">
            <Text scale="footnote" className="text-neutrals-700">
              No version yet
            </Text>
          </div>
        ) : (
          versions.map((version) => (
            <VersionItem
              key={version.id}
              version={version}
              active={version.id === selectedId}
              onSelect={() => onSelect(version.id)}
            />
          ))
        )}
      </div>

      <div className="border-t border-primary-100 p-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-full"
          loading={isStartingDraft}
          disabled={disabled || hasDraft}
          onClick={onStartDraft}
        >
          New draft
        </Button>

        {hasDraft && (
          <Text scale="footnote" className="mt-2 text-neutrals-600">
            A draft is already open.
          </Text>
        )}
      </div>
    </section>
  );
}
