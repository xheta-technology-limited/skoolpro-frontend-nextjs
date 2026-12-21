/** One version (published or draft) of a syllabus. */
export type SyllabusVersion = {
  id: string;
  syllabus_id: string;
  status: "published" | "draft";
  version_label: string | null;
  major: number | null;
  minor: number | null;
  is_editable: boolean;
  /** Topics and subtopics together. */
  topics_count: number;
  cloned_from_version_id: string | null;
  change_notes: string | null;
  published_at: string | null;
  published_by: string | null;
  created_at: string;
  updated_at: string;
};

/** Every state a version can be in, including ones replaced by a newer publish. */
export type SyllabusVersionLifecycle = "published" | "draft" | "superseded";

/** A version as returned by the versions list and the version tree. */
export type SyllabusVersionSummary = Omit<SyllabusVersion, "status"> & {
  status: SyllabusVersionLifecycle;
};

/** Curriculum summary embedded in a syllabus. */
export type SyllabusCurriculumRef = {
  id: string;
  name: string;
  is_archived: boolean;
};

/** Subject summary embedded in a syllabus. */
export type SyllabusSubjectRef = {
  id: string;
  name: string;
  code: string;
};

/** Level summary embedded in a syllabus. */
export type SyllabusLevelRef = {
  id: string;
  name: string;
};

/** A curriculum's syllabus for one subject at one education level. */
export type Syllabus = {
  id: string;
  curriculum_id: string;
  curriculum: SyllabusCurriculumRef;
  subject_id: string;
  subject: SyllabusSubjectRef;
  education_level_id: string;
  education_level: SyllabusLevelRef;
  current_version: SyllabusVersion | null;
  draft_version: SyllabusVersion | null;
  title: string | null;
  display_title: string;
  created_at: string;
  updated_at: string;
};
