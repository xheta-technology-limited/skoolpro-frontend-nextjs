// Mirrors the backend's CurriculumFrameworkEnum.
export const CURRICULUM_FRAMEWORKS = [
  "nerdc",
  "cambridge",
  "british",
  "american",
  "cbc",
  "caps",
  "custom",
] as const;

export type CurriculumFramework = (typeof CURRICULUM_FRAMEWORKS)[number];

const FRAMEWORK_LABELS: Record<CurriculumFramework, string> = {
  nerdc: "Nigerian (NERDC)",
  cambridge: "Cambridge",
  british: "British National Curriculum",
  american: "American",
  cbc: "Competency-Based Curriculum",
  caps: "CAPS (South Africa)",
  custom: "Custom",
};

export const CURRICULUM_FRAMEWORK_OPTIONS = CURRICULUM_FRAMEWORKS.map(
  (value) => ({ value, label: FRAMEWORK_LABELS[value] })
);

/** Exam bodies a curriculum can prepare learners for, as shown in the design. */
export const CURRICULUM_EXAM_BODY_OPTIONS = [
  { value: "waec", label: "WAEC (WASSCE)" },
  { value: "neco", label: "NECO (SSCE)" },
  { value: "bece", label: "BECE" },
  { value: "nabteb", label: "NABTEB" },
  { value: "jamb", label: "JAMB" },
  { value: "igcse", label: "IGCSE" },
];

/** Objective types accepted by the create-objective endpoint. */
export const OBJECTIVE_TYPE_OPTIONS = [
  { value: "objective", label: "Learning objective" },
  { value: "competency", label: "Competency" },
  { value: "outcome", label: "Outcome" },
];

/** Bloom's taxonomy levels accepted by the create-objective endpoint. */
export const BLOOM_LEVEL_OPTIONS = [
  { value: "remember", label: "Remember" },
  { value: "understand", label: "Understand" },
  { value: "apply", label: "Apply" },
  { value: "analyse", label: "Analyse" },
  { value: "evaluate", label: "Evaluate" },
  { value: "create", label: "Create" },
];
