/** An objective that links to a standard, with the topic it belongs to. */
export type CoverageObjective = {
  id: string;
  statement: string;
  curriculum_topic_id: string;
  /** Code of the topic the objective sits on, e.g. `T1`. */
  topic_code?: string | null;
  topic_title: string;
};

/** One node of the set, with the objectives in this version that link to it. */
export type CoverageStandard = {
  id: string;
  code: string;
  description: string;
  parent_id: string | null;
  is_leaf: boolean;
  retired: boolean;
  objectives: CoverageObjective[];
};

/** A leaf standard with no objective in this version. */
export type UncoveredStandard = {
  id: string;
  code: string;
  description: string;
};

/** One set's standards coverage for one syllabus version. */
export type StandardsCoverage = {
  syllabus_version_id: string;
  standard_set_id: string;
  standards: CoverageStandard[];
  uncovered: UncoveredStandard[];
  counted: number;
  covered: number;
  coverage_percent: number | null;
};
