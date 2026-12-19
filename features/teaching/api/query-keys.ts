/** Query-key factory for the teacher's own teaching context. */
export const teachingKeys = {
  all: ["teaching"] as const,
  /** Key for the caller's allocations, term and year. */
  mine: ["teaching", "me"] as const,
};
