/** A learning objective on a syllabus topic, as the plan pickers need it. */
export type SyllabusTreeObjective = {
  id: string;
  statement: string;
  bloom_level: string | null;
  bloom_label: string | null;
  standard_code: string | null;
  sequence: number;
};

/**
 * One topic (or subtopic) in a syllabus version's tree. The tree endpoint backs
 * the syllabus editor too, but a plan only reads the parts its pickers show.
 */
export type SyllabusTreeTopic = {
  id: string;
  parent_id: string | null;
  is_subtopic: boolean;
  code: string | null;
  title: string;
  objectives: SyllabusTreeObjective[];
  subtopics: SyllabusTreeTopic[];
};

/** A syllabus version plus its topics, as `GET /syllabus-versions/{v}/tree` returns it. */
export type SyllabusTree = {
  version: {
    id: string;
    version_label: string | null;
    status: string;
  };
  topics: SyllabusTreeTopic[];
};
