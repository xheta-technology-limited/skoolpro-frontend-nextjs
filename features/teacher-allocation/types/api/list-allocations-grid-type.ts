export type AllocationGridEducationLevel = {
  id: string;
  name: string;
};

export type AllocationGridSection = {
  id: string;
  name: string;
};

export type AllocationGridSubject = {
  id: string;
  name: string;
  code: string;
};

export type AllocationGridStaff = {
  id: string;
  name: string;
  staff_number: string;
};

export type AllocationGridAllocation = {
  id: string;
  role: string;
  is_active: boolean;
  staff: AllocationGridStaff;
};

export type AllocationGridCell = {
  class_section_id: string;
  offered: boolean;
  has_lead: boolean;
  allocations: AllocationGridAllocation[];
};

export type AllocationGridRow = {
  subject_level_assignment_id: string;
  subject: AllocationGridSubject;
  scope: string;
  class_section_id: string | null;
  is_compulsory: boolean;
  cells: AllocationGridCell[];
};

export type AllocationGridSummary = {
  offered_cells: number;
  missing_leads: number;
};

export type ListAllocationsGridResponse = {
  academic_year_id: string;
  education_level: AllocationGridEducationLevel;
  sections: AllocationGridSection[];
  rows: AllocationGridRow[];
  summary: AllocationGridSummary;
};
