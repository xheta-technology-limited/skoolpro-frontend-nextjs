import type { SyllabusVersionSummary } from "@/features/curricula/types/api/syllabus";
import type { SyllabusVersionEntry } from "@/features/curricula/types/syllabus-editor";

/** "25 Aug 2026" */
function formatDate(value: string | null): string {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** "11:30" */
function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "just now" for the first minute, then the time. */
function formatSaved(value: string): string {
  const elapsed = Date.now() - new Date(value).getTime();

  if (elapsed >= 0 && elapsed < 60_000) return "just now";

  return formatTime(value);
}

function topicsLabel(count: number): string {
  return `${count} ${count === 1 ? "topic" : "topics"}`;
}

/** Turn the version list into the cards shown in the Versions panel. */
export function buildVersionEntries(
  versions: SyllabusVersionSummary[]
): SyllabusVersionEntry[] {
  const labelsById = new Map(
    versions.map((version) => [version.id, version.version_label])
  );

  return versions.map((version) => {
    const topics = topicsLabel(version.topics_count);

    if (version.status === "draft") {
      const sourceLabel = version.cloned_from_version_id
        ? labelsById.get(version.cloned_from_version_id)
        : null;

      return {
        id: version.id,
        label: "Draft",
        status: "draft",
        detail: sourceLabel
          ? `Editing · based on v${sourceLabel}`
          : "Editing · started empty",
        meta: `Saved ${formatSaved(version.updated_at)} · ${topics}`,
      };
    }

    if (version.status === "published") {
      return {
        id: version.id,
        label: version.version_label ? `V ${version.version_label}` : "Published",
        status: "published",
        detail: "What teachers use now",
        meta: `Published ${formatDate(version.published_at)} · ${topics}`,
      };
    }

    return {
      id: version.id,
      label: version.version_label ? `V ${version.version_label}` : "Superseded",
      status: "superseded",
      // A superseded version's updated_at is when it was replaced.
      detail: `Replaced on ${formatDate(version.updated_at)}`,
      meta: `Published ${formatDate(version.published_at)} · ${topics}`,
    };
  });
}
