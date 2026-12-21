import type { SyllabusVersionLifecycle } from "./api/syllabus";

/** Presentation-friendly row in the syllabus editor's Versions panel. */
export type SyllabusVersionEntry = {
  id: string;
  /** "Draft" or a version label such as "V 1.2". */
  label: string;
  status: SyllabusVersionLifecycle;
  /** First meta line, e.g. "Editing · based on v1.2". */
  detail: string;
  /** Second meta line, e.g. "Saved 11:30 · 10 topics". */
  meta: string;
};
