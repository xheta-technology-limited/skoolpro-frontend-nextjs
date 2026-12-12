/** Query-key factory for curriculum queries. */
export const curriculumKeys = {
  all: ["curricula"] as const,
  detail: (id: string) => ["curricula", "detail", id] as const,
  /** Key for one curriculum's scopes. */
  scopes: (id: string) => ["curricula", "scopes", id] as const,
  /** Key for the curriculum picker for one level. */
  levelPicker: (levelId: string) =>
    ["curricula", "level-picker", levelId] as const,
  /** Key for a filtered, paginated list; includes every request param. */
  filtered: (
    search?: string,
    framework?: string,
    includeArchived?: boolean,
    page?: number,
    perPage?: number
  ) =>
    [
      "curricula",
      "filtered",
      search ?? "",
      framework ?? "",
      includeArchived ?? false,
      page ?? 1,
      perPage ?? 50,
    ] as const,
};

/** Query-key factory for a curriculum's syllabi. */
export const syllabusKeys = {
  all: ["curricula", "syllabi"] as const,
  detail: (syllabusId: string) =>
    ["curricula", "syllabi", "detail", syllabusId] as const,
  /** Key for a curriculum's syllabi, including every filter param. */
  list: (curriculumId: string, subjectId?: string, levelId?: string) =>
    [
      "curricula",
      "syllabi",
      curriculumId,
      subjectId ?? "",
      levelId ?? "",
    ] as const,
};

/** Query-key factory for a syllabus's versions and their trees. */
export const syllabusVersionKeys = {
  /** Key for a syllabus's version list. */
  list: (syllabusId: string) =>
    ["curricula", "syllabi", "versions", syllabusId] as const,
  /** Key for one version's topic tree. */
  tree: (versionId: string) =>
    ["curricula", "syllabi", "version-tree", versionId] as const,
  /** Key for one version's standards coverage for a set. */
  coverage: (versionId: string, standardSetId: string) =>
    [
      "curricula",
      "syllabi",
      "standards-coverage",
      versionId,
      standardSetId,
    ] as const,
  /** Prefix covering every version's coverage; for catalogue-wide changes. */
  coverageAll: ["curricula", "syllabi", "standards-coverage"] as const,
};

/** Query-key factory for standard sets. */
export const standardSetKeys = {
  all: ["standard-sets"] as const,
  detail: (id: string) => ["standard-sets", "detail", id] as const,
  /** Key for a filtered list; includes every request param. */
  filtered: (params?: {
    framework?: string;
    subject_id?: string;
    source?: string;
    active?: boolean;
  }) => ["standard-sets", "filtered", params ?? {}] as const,
};

/** Query-key factory for shipped standard catalogues. */
export const standardCatalogueKeys = {
  all: ["standard-catalogues"] as const,
};
