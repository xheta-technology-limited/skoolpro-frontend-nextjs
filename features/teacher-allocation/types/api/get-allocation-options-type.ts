export type AllocationOptionAcademicYear = {
  id: string;
  name: string;
  status: string;
};

export type AllocationOptionSubject = {
  id: string;
  name: string;
  code: string;
};

export type AllocationOptionLead = {
  allocation_id: string;
  staff_id: string;
  name: string;
};

export type AllocationOptionOffering = {
  subject_level_assignment_id: string;
  subject: AllocationOptionSubject;
  scope: string;
  is_compulsory: boolean;
  lead: AllocationOptionLead | null;
};

export type AllocationOptionSection = {
  id: string;
  name: string;
  offerings: AllocationOptionOffering[];
};

export type AllocationOptionLevel = {
  id: string;
  name: string;
  sections: AllocationOptionSection[];
};

export type GetAllocationOptionsResponse = {
  academic_year_id: string;
  academic_years: AllocationOptionAcademicYear[];
  levels: AllocationOptionLevel[];
};
