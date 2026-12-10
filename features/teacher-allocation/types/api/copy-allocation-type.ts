export type CopyAllocationSkipped = {
  assignment_removed: number;
  assignment_inactive: number;
  section_removed: number;
  section_not_covered: number;
  staff_ineligible: number;
  already_exists: number;
};

export type CopyAllocationResponse = {
  created: number;
  demoted_to_assistant: number;
  skipped: CopyAllocationSkipped;
  skipped_total: number;
};
