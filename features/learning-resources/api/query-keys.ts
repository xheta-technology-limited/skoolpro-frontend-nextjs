export const learningResourceKeys = {
  all: ["learning-resources"] as const,
  byPage: (page: number) => ["learning-resources", "page", page] as const,
  detail: (id: string) => ["learning-resources", "detail", id] as const,
  filtered: (search: string, page?: number) =>
    ["learning-resources", "filtered", search, page ?? 0] as const,
  list: (params?: Record<string, unknown>) =>
    ["learning-resources", "list", params ?? {}] as const,
};
