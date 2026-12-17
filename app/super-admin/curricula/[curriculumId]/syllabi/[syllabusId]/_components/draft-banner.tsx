import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";

interface Props {
  /** Published version the draft was copied from, e.g. "v1.2". */
  basedOn?: string | null;
  changeNotes?: string | null;
  onDiscard?: () => void;
  isDiscarding?: boolean;
  onPublish?: () => void;
}

/** Amber banner shown while the draft version is selected. */
export default function DraftBanner({
  basedOn,
  changeNotes,
  onDiscard,
  isDiscarding,
  onPublish,
}: Props) {
  return (
    <div className="flex flex-col gap-4 rounded-ml border border-secondary-300 bg-secondary-100 p-4 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Text weight="accent" scale="caption" className="text-neutrals-900">
          Draft — not visible to teachers yet
        </Text>
        <Text
          scale="footnote"
          className="text-[0.875rem] text-neutrals-700"
        >
          {basedOn
            ? `A working copy of ${basedOn}. Teachers keep using ${basedOn} until you publish.`
            : "The first draft of this syllabus. Nobody sees it until you publish it as v1.0."}{" "}
          {changeNotes ?? "Drag to reorder; click a title to edit."}
        </Text>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          variant="tertiary"
          size="sm"
          className="bg-white! text-primary-800!"
          onClick={onDiscard}
          loading={isDiscarding}
        >
          Discard draft
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="border-primary-800! bg-white! text-primary-800! hover:bg-white!"
          onClick={onPublish}
        >
          Publish draft
        </Button>
      </div>
    </div>
  );
}
