import type { Curriculum } from "./curriculum";

/** How the curriculum matched: a level override or its whole stage. */
export type LevelCurriculumMatch = "level" | "stage";

/** One row of the curriculum picker for a level. */
export type LevelCurriculumOption = {
  /** The nested curriculum omits `syllabi_count` and `scopes`. */
  curriculum: Omit<Curriculum, "syllabi_count" | "scopes">;
  scope_id: string;
  match: LevelCurriculumMatch;
  is_primary: boolean;
  is_effective_primary: boolean;
};
