"use client";

import ImportWizardModal from "@/components/common/import-wizard/import-wizard-modal";
import { standardSetKeys } from "@/features/curricula/api/query-keys";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  standardSetId: string;
}

/**
 * Import standards into one standard set from a CSV, using the shared
 * `/imports` wizard. Parent rows must come before their children.
 */
export default function ImportStandardsModal({
  open,
  onOpenChange,
  standardSetId,
}: Props) {
  return (
    <ImportWizardModal
      open={open}
      onOpenChange={onOpenChange}
      title="Import Standards"
      entityType="standards"
      context={{ standard_set_id: standardSetId }}
      templateLabel="Standard import template"
      templateHint="CSV · required"
      invalidateQueryKeys={[
        standardSetKeys.detail(standardSetId),
        standardSetKeys.all,
      ]}
    />
  );
}
