import { api } from "@/lib/api";
import {
  ApplyMappingPayload,
  ApplyMappingResponse,
  ImportRecord,
  PreviewMappingResponse,
} from "./types";

export type StartImportJobVariables = {
  file: File;
  /** Import entity, e.g. `syllabus_topics` or `standards`. */
  entityType: string;
  /** Extra context posted as `context[key]`, e.g. `{ syllabus_version_id }`. */
  context?: Record<string, string>;
};

/** Upload a file and create an import job. */
export const startImportJob = ({
  file,
  entityType,
  context,
}: StartImportJobVariables): Promise<ImportRecord> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("entity_type", entityType);

  for (const [key, value] of Object.entries(context ?? {})) {
    formData.append(`context[${key}]`, value);
  }

  return api.post("imports", formData);
};

export const getImportJob = (jobId: string): Promise<ImportRecord> =>
  api.get(`imports/${jobId}`);

export const previewMapping = (
  jobId: string
): Promise<PreviewMappingResponse> => api.get(`imports/${jobId}/preview-mapping`);

export const applyMapping = (
  jobId: string,
  data: ApplyMappingPayload
): Promise<ApplyMappingResponse> =>
  api.post(`imports/${jobId}/apply-mapping`, data);

export const validateImport = (jobId: string): Promise<ImportRecord> =>
  api.post(`imports/${jobId}/validate`);

export const commitImport = (jobId: string): Promise<ImportRecord> =>
  api.post(`imports/${jobId}/commit`);

export const rollbackImport = (jobId: string): Promise<null> =>
  api.post(`imports/${jobId}/rollback`);

export const getImportErrorReport = (jobId: string): Promise<Blob> =>
  api.get(`imports/${jobId}/error-report`, {
    raw: true,
    responseType: "blob",
  });

export const getImportTemplate = (entity: string): Promise<Blob> =>
  api.get(`imports/template/${entity}`, { raw: true, responseType: "blob" });
