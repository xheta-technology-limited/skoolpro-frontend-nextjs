import { LearningResource } from "@/features/learning-resources/types/api/learning-resource";
import ResourceCard from "./resource";
import { UseQueryResult } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { LearningResourcesResponse } from "@/features/learning-resources/api/list-resources";
import ResourceInfo from "./resource-info";
import { useState } from "react";

const DUMMY_RESOURCES: LearningResource[] = Array.from(
  { length: 20 },
  (_, i) => {
    const kinds = [
      "pdf",
      "link",
      "document",
      "image",
      "audio",
      "video",
      "presentation",
    ] as const;
    const kind = kinds[i % kinds.length];
    const statuses = [
      { status: "published", label: "Published" },
      { status: "draft", label: "Draft" },
      { status: "archived", label: "Archived" },
    ] as const;
    const status = statuses[i % statuses.length];
    const subjectNames = [
      "Mathematics",
      "English",
      "Physics",
      "Biology",
      "Chemistry",
    ];
    const subjectName = subjectNames[i % subjectNames.length];

    return {
      id: `resource-${i + 1}`,
      title: `Lesson Resource ${i + 1}`,
      description: `Dummy description for lesson resource ${i + 1}`,
      kind,
      kind_label: "",
      status: status.status,
      status_label: status.label,
      subject_level_assignment_id: `sla-${i + 1}`,
      subject: { id: `subject-${i + 1}`, name: subjectName },
      class_section_id: `section-${i + 1}`,
      class_section: {
        id: `section-${i + 1}`,
        name: `Grade ${(i % 12) + 1} A`,
      },
      curriculum_topic_id: `topic-${i + 1}`,
      topic: { id: `topic-${i + 1}`, title: `Topic ${i + 1}` },
      original_filename: kind === "link" ? null : `resource-${i + 1}.${kind}`,
      mime_type: kind === "link" ? null : "application/octet-stream",
      size_bytes: kind === "link" ? null : (i + 1) * 1024 * 512,
      url:
        kind === "link"
          ? `https://www.example${i + 1}.com/lesson-resource`
          : `https://api.skoolpro.net/resources/resource-${i + 1}`,
      download_url:
        kind === "link"
          ? null
          : `https://api.skoolpro.net/resources/resource-${i + 1}/download`,
      uploaded_by: `user-${i + 1}`,
      published_at:
        status.status === "published" ? "2026-01-01T00:00:00Z" : null,
      archived_at: status.status === "archived" ? "2026-02-01T00:00:00Z" : null,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    };
  }
);

interface Props {
  data: UseQueryResult<LearningResourcesResponse, ServerErrorResponse>;
}
export default function Main({ data }: Props) {
  const [selected, setSelected] = useState<LearningResource | undefined>(
    undefined
  );
  return (
    <div className="flex gap-4 w-full">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] sm:grid-cols-[repeat(auto-fit,minmax(400px,1fr))] gap-3 flex-1">
        {DUMMY_RESOURCES.map((r, i) => (
          <ResourceCard
            onClick={() => setSelected(r)}
            key={r.id}
            resource={r}
            usedInPlans={i % 4}
            active={selected?.id === r.id}
          />
        ))}
      </div>

      {selected && (
        <ResourceInfo
          resource={selected}
          onOpenChange={() => setSelected(undefined)}
        />
      )}
    </div>
  );
}
