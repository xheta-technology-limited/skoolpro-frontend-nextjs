import { Text } from "@/components/ui";
import type { SyllabusVersionEntry } from "@/features/curricula/types/syllabus-editor";

const BADGES: Record<
  SyllabusVersionEntry["status"],
  { text: string; className: string }
> = {
  draft: {
    text: "Draft",
    className: "bg-secondary-100 text-secondary-700",
  },
  published: {
    text: "Published",
    className: "bg-success-100 text-success-700",
  },
  superseded: {
    text: "Superseded",
    className: "bg-neutrals-100 text-neutrals-600",
  },
};

interface Props {
  version: SyllabusVersionEntry;
  active: boolean;
  onSelect: () => void;
}

/** One card in the Versions panel. */
export default function VersionItem({ version, active, onSelect }: Props) {
  const badge = BADGES[version.status];

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className={`flex w-full flex-col gap-1.5 rounded-m border bg-white p-3 text-left transition-colors ${
        active
          ? "border-primary-200"
          : "border-transparent hover:border-primary-100"
      }`}
    >
      <span className="flex items-center gap-2">
        <Text as="span" scale="footnote" className="text-[0.875rem] text-neutrals-900">
          {version.label}
        </Text>
        <span
          className={`rounded-full px-2 py-0.5 text-[0.625rem] font-medium ${badge.className}`}
        >
          {badge.text}
        </span>
      </span>

      <Text as="span" scale="footnote" className="text-neutrals-600">
        {version.detail}
      </Text>
      <Text as="span" scale="footnote" className="text-neutrals-600">
        {version.meta}
      </Text>
    </button>
  );
}
