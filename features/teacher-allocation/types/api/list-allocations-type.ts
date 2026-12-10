import { PaginationMeta } from "@/types/api";

export type TeachingAllocationStaff = {
  id: string;
  name: string;
  staff_number: string;
};

export type TeachingAllocationSubject = {
  id: string;
  name: string;
  code: string;
};

export type TeachingAllocationSubjectAssignment = {
  id: string;
  education_level_id: string;
  class_section_id: string | null;
  is_compulsory: boolean;
  subject: TeachingAllocationSubject;
};

export type TeachingAllocationClassSection = {
  id: string;
  name: string;
  education_level_id: string;
};

export type TeachingAllocationAcademicYear = {
  id: string;
  name: string;
};

export type TeachingAllocation = {
  id: string;
  role: string;
  role_label: string;
  is_active: boolean;
  staff_id: string;
  staff: TeachingAllocationStaff;
  subject_level_assignment_id: string;
  subject_assignment: TeachingAllocationSubjectAssignment;
  class_section_id: string | null;
  class_section: TeachingAllocationClassSection | null;
  academic_year_id: string;
  academic_year: TeachingAllocationAcademicYear;
  copied_from_id: string | null;
  created_at: string;
  updated_at: string;
};

export type TeachingAllocationPaginationLinks = {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
};

export type ListAllocationsResponse = {
  data: TeachingAllocation[];
  links: TeachingAllocationPaginationLinks;
  meta: PaginationMeta;
};
