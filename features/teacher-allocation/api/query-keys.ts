export const teachingAllocationKeys = {
  all: ["teaching-allocations"] as const,
  list: (params?: object) =>
    ["teaching-allocations", "list", params ?? {}] as const,
  grid: (params?: object) =>
    ["teaching-allocations", "grid", params ?? {}] as const,
};
