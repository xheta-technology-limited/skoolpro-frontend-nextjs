export type StandardSetSource = "shipped" | "school";

/** One node of a standard set's tree. */
export type Standard = {
  id: string;
  standard_set_id: string;
  parent_id: string | null;
  code: string;
  description: string;
  education_level_id: string | null;
  level_label: string | null;
  sequence: number;
  retired: boolean;
  retired_at: string | null;
  children: Standard[];
};

/** A school's standard set, as returned by the list endpoint. */
export type StandardSet = {
  id: string;
  name: string;
  code: string;
  framework: string;
  framework_label: string;
  source: StandardSetSource;
  read_only: boolean;
  shipped_key: string | null;
  source_version: string | null;
  /** `null` for sets that aren't tied to a subject (e.g. some shipped ones). */
  subject_id: string | null;
  is_active: boolean;
  standards_count: number;
  created_at: string;
  updated_at: string;
};

/** One set with its standards tree. */
export type StandardSetDetail = Omit<StandardSet, "standards_count"> & {
  standards: Standard[];
};
