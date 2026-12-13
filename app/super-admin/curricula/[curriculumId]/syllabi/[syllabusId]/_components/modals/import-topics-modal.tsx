"use client";

import ImportWizardModal from "@/components/common/import-wizard/import-wizard-modal";
import {
  syllabusKeys,
  syllabusVersionKeys,
} from "@/features/curricula/api/query-keys";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versionId: string;
}

/**
 * Import topics into a draft version from a CSV, using the shared `/imports`
 * wizard (one row per topic → subtopic → objective).
 */
export default function ImportTopicsModal({
  open,
  onOpenChange,
  versionId,
}: Props) {
  return (
    <ImportWizardModal
      open={open}
      onOpenChange={onOpenChange}
      title="Import Topics"
      entityType="syllabus_topics"
      context={{ syllabus_version_id: versionId }}
      templateLabel="Topic import template"
      templateHint="CSV · required"
      invalidateQueryKeys={[
        syllabusVersionKeys.tree(versionId),
        syllabusKeys.all,
      ]}
    />
  );
}
