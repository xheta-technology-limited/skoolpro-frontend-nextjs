/** A learning objective attached to a topic or subtopic. */
export type SyllabusObjective = {
  id: string;
  curriculum_topic_id: string;
  type: string;
  type_label: string;
  statement: string;
  bloom_level: string | null;
  bloom_label: string | null;
  bloom_rank: number | null;
  standard_code: string | null;
  /** Linked standard id; `null` when the code is free text. */
  standard_id?: string | null;
  /** The linked standard, when one is set. */
  standard?: {
    id: string;
    code: string;
    description: string;
    retired: boolean;
  } | null;
  sequence: number;
};

/** One topic (or subtopic) in a syllabus version's tree. */
export type SyllabusTopicNode = {
  id: string;
  syllabus_version_id: string;
  parent_id: string | null;
  is_subtopic: boolean;
  code: string | null;
  title: string;
  description: string | null;
  sequence: number;
  suggested_term_index: number | null;
  suggested_periods: number | null;
  lineage_key: string;
  objectives: SyllabusObjective[];
  prerequisite_ids: string[];
  subtopics: SyllabusTopicNode[];
};
