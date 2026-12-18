export const academicYearKeys = {
  all: ["academic-year"] as const,
  detail: (id: string) => ["academic-year", id] as const,
  current: ["academic-year", "current"] as const,
};

export const presetKeys = {
  all: ["education-presets"] as const,
  detail: (id: string) => ["education-presets", id] as const,
};

export const levelKeys = {
  all: ["education-level"] as const,
  detail: (id: string) => ["education-level", id] as const,
};

export const armKeys = {
  all: ["level-arms"] as const,
  detail: (id: string) => ["level-arms", id] as const,
};

export const classSectionKeys = {
  all: ["class-sections"] as const,
};

export const educationStageKeys = {
  all: ["education-stage"] as const,
  detail: (id: string) => ["education-stage", id] as const,
};

export const schoolSubjectKeys = {
  all: ["school-subjects"] as const,
  detail: (id: string) => ["school-subjects", id] as const,
  filtered: (params: { department?: string; stage?: string }) =>
    ["school-subjects", params] as const,
};

export const assignedSubjectKeys = {
  all: ["assigned-subjects"] as const,
  detail: (level: string) => ["assigned-subjects", level] as const,
  bySection: (section: string) =>
    ["assigned-subjects", "section", section] as const,
  bySubject: (subject: string) =>
    ["assigned-subjects", "subject", subject] as const,
  topics: (assignment: string) =>
    ["assigned-subjects", "topics", assignment] as const,
};

export const academicTermKeys = {
  all: ["academic-terms"] as const,
  current: ["academic-terms", "current"] as const,
};

export const schoolTypeKeys = {
  all: ["school-types"] as const,
};

export const educationSummaryKeys = {
  all: ["education-summary"] as const,
};

export const departmentKeys = {
  all: ["departments"] as const,
};
