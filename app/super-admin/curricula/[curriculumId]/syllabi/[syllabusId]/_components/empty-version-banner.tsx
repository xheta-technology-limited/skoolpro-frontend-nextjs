import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";

interface Props {
  subjectName: string;
  levelName: string;
  isArchived: boolean;
  onStartDraft: () => void;
  isStartingDraft: boolean;
}

/** Amber banner shown when a syllabus has no versions at all. */
export default function EmptyVersionBanner({
  subjectName,
  levelName,
  isArchived,
  onStartDraft,
  isStartingDraft,
}: Props) {
  return (
    <div className="flex flex-col gap-4 rounded-ml border border-secondary-300 bg-secondary-100 p-4 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Text weight="accent" scale="caption" className="text-neutrals-900">
          No version yet
        </Text>
        <Text scale="footnote" className="text-[0.875rem] text-neutrals-700">
          This syllabus has no topics yet. Start the first draft, add topics and
          objectives (or import them from a standard set), then publish it as
          v1.0. Until then, teachers can&apos;t create a scheme of work for{" "}
          {subjectName} — {levelName}: it fails with no published version.
        </Text>
      </div>

      <Button
        type="button"
        variant="primary"
        size="md"
        loading={isStartingDraft}
        disabled={isArchived}
        onClick={onStartDraft}
        className="shrink-0 self-start md:self-auto"
      >
        Start first draft
      </Button>
    </div>
  );
}
