export const teachingAllocationKeys = {
  all: ["teaching-allocations"] as const,
  list: (params?: object) =>
    ["teaching-allocations", "list", params ?? {}] as const,
  grid: (params?: object) =>
    ["teaching-allocations", "grid", params ?? {}] as const,
  options: ["teaching-allocations", "options"] as const,
  recommendedTeachers: (assignment: string, params?: object) =>
    [
      "teaching-allocations",
      "recommended-teachers",
      assignment,
      params ?? {},
    ] as const,
};
