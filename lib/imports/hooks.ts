import { useMutation, useQuery, useQueryClient, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import {
  applyMapping,
  commitImport,
  getImportErrorReport,
  getImportJob,
  getImportTemplate,
  previewMapping,
  rollbackImport,
  startImportJob,
  validateImport,
  StartImportJobVariables,
} from "./client";
import { importKeys, importTemplateKeys } from "./query-keys";
import {
  ApplyMappingPayload,
  ApplyMappingResponse,
  ImportRecord,
  PreviewMappingResponse,
} from "./types";

export const useStartImportJob = () => {
  return useMutation<
    ImportRecord,
    ServerErrorResponse,
    StartImportJobVariables
  >({
    mutationFn: (variables) => startImportJob(variables),
  });
};

export const useGetImportJob = (
  jobId: string,
  options?: Partial<UseQueryOptions<ImportRecord, ServerErrorResponse>>
) => {
  return useQuery<ImportRecord, ServerErrorResponse>({
    queryFn: () => getImportJob(jobId),
    queryKey: importKeys.detail(jobId),
    ...options,
  });
};

export const usePreviewMapping = (
  jobId: string,
  options?: Partial<
    UseQueryOptions<PreviewMappingResponse, ServerErrorResponse>
  >
) => {
  return useQuery<PreviewMappingResponse, ServerErrorResponse>({
    queryFn: () => previewMapping(jobId),
    queryKey: importKeys.preview(jobId),
    ...options,
  });
};

export const useApplyMapping = (jobId: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    ApplyMappingResponse,
    ServerErrorResponse,
    ApplyMappingPayload
  >({
    mutationFn: (data) => applyMapping(jobId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: importKeys.detail(jobId) });
      queryClient.invalidateQueries({ queryKey: importKeys.preview(jobId) });
    },
  });
};

export const useValidateImport = (jobId: string) => {
  const queryClient = useQueryClient();

  return useMutation<ImportRecord, ServerErrorResponse, void>({
    mutationFn: () => validateImport(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: importKeys.detail(jobId) });
      queryClient.invalidateQueries({ queryKey: importKeys.preview(jobId) });
    },
  });
};

export const useCommitImport = (jobId: string) => {
  const queryClient = useQueryClient();

  return useMutation<ImportRecord, ServerErrorResponse, void>({
    mutationFn: () => commitImport(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: importKeys.detail(jobId) });
    },
  });
};

export const useRollbackImport = (jobId: string) => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, void>({
    mutationFn: () => rollbackImport(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: importKeys.detail(jobId) });
    },
  });
};

export const useImportErrorReport = (
  jobId: string,
  options?: Partial<UseQueryOptions<Blob, ServerErrorResponse>>
) => {
  return useQuery<Blob, ServerErrorResponse>({
    queryFn: () => getImportErrorReport(jobId),
    queryKey: importKeys.errors(jobId),
    ...options,
  });
};

export const useImportTemplate = (
  entity: string,
  options?: Partial<UseQueryOptions<Blob, ServerErrorResponse>>
) => {
  return useQuery<Blob, ServerErrorResponse>({
    queryFn: () => getImportTemplate(entity),
    queryKey: importTemplateKeys.detail(entity),
    ...options,
  });
};
