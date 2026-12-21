/** Stage summary embedded in a curriculum scope. */
export type CurriculumScopeStage = {
  id: string;
  name: string;
};

/** Level summary embedded in a curriculum scope; null when the scope is stage-wide. */
export type CurriculumScopeLevel = {
  id: string;
  name: string;
};

/** Placement of a curriculum on an education stage or level. */
export type CurriculumScope = {
  id: string;
  curriculum_id: string;
  education_stage_id: string;
  education_stage: CurriculumScopeStage;
  education_level_id: string | null;
  education_level: CurriculumScopeLevel | null;
  is_level_override: boolean;
  is_primary: boolean;
};

export type Curriculum = {
  id: string;
  name: string;
  code: string;
  framework: string;
  framework_label: string;
  exam_bodies: string[];
  exam_body_labels: string[];
  description: string;
  is_archived: boolean;
  archived_at: string | null;
  cloned_from_curriculum_id: string | null;
  syllabi_count: number;
  scopes: CurriculumScope[];
  created_at: string;
  updated_at: string;
};

/** Archive/unarchive response: the curriculum without its scopes. */
export type CurriculumWithoutScopes = Omit<Curriculum, "scopes">;
