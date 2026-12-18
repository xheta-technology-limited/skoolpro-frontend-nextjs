import type { ClassSection } from "./class-sections";
import type { EducationLevel } from "./levels";

export type SubjectAssignmentBySubject = {
  id: string;
  school_id: string;
  subject_id: string;
  education_level_id: string;
  class_section_id: string;
  is_whole_level: boolean;
  is_compulsory: boolean;
  pass_mark: number;
  is_active: boolean;
  level: Omit<EducationLevel, "stage">;
  section: ClassSection;
  created_at: string;
  updated_at: string;
};
