/** A topic reference on a scheme entry. */
export type SchemeEntryTopicRef = {
  id: string;
  code: string | null;
  title: string;
  is_subtopic: boolean;
  parent_title: string | null;
};

/** One planned week on a scheme of work. */
export type SchemeEntry = {
  id: string;
  scheme_of_work_id: string;
  week_number: number;
  sequence: number;
  planned_periods: number;
  notes: string | null;
  curriculum_topic_id: string;
  topic: SchemeEntryTopicRef;
};

/** A scheme of work with its entries, as `GET /schemes-of-work/{scheme}` returns it. */
export type SchemeOfWork = {
  id: string;
  title: string;
  status: string;
  academic_term_id: string;
  syllabus_version_id: string;
  weeks: number;
  current_week: number | null;
  entries: SchemeEntry[];
};
