export const teachingAllocationKeys = {
  all: ["teaching-allocations"] as const,
  list: (params?: object) =>
    ["teaching-allocations", "list", params ?? {}] as const,
  grid: (params?: object) =>
    ["teaching-allocations", "grid", params ?? {}] as const,
  currentAcademicYear: () =>
    ["teaching-allocations", "current-academic-year"] as const,
};
