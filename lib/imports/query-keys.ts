export const importKeys = {
  all: ["imports"] as const,
  detail: (jobId: string) => ["imports", jobId] as const,
  preview: (jobId: string) => ["imports", jobId, "preview"] as const,
  errors: (jobId: string) => ["imports", jobId, "errors"] as const,
};

export const importTemplateKeys = {
  all: ["import-template"] as const,
  detail: (entity: string) => ["import-template", entity] as const,
};
