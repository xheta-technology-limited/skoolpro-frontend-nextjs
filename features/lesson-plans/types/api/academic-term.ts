/** One term of the current academic year, as the term picker reads it. */
export type AcademicTerm = {
  id: string;
  name: string;
  sequence: number;
  starts_on: string;
  ends_on: string;
  status: string;
};
