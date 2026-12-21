import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { PaginationMeta, ServerErrorResponse } from "@/types/api";
import { learningResourceKeys } from "./query-keys";
import { LearningResource } from "../types/api/learning-resource";

export interface LearningResourcesResponse {
  data: LearningResource[];
  meta: PaginationMeta;
}

export type ListLearningResourcesParams = {
  subject_level_assignment_id?: string;
  class_section_id?: string;
  curriculum_topic_id?: string;
  kind?: LearningResource["kind"];
  status?: string;
  q?: string;
  mine?: 1 | 0;
  page?: number;
  per_page?: number;
};

export const listResources = (
  params?: ListLearningResourcesParams
): Promise<LearningResourcesResponse> => {
  const searchParams = new URLSearchParams();
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    }
  }
  const query = searchParams.toString();
  return api.get(`learning-resources${query ? `?${query}` : ""}`, {
    raw: true,
  });
};

export const useListResources = (
  params?: ListLearningResourcesParams,
  options?: Partial<
    UseQueryOptions<LearningResourcesResponse, ServerErrorResponse>
  >
) => {
  return useQuery<LearningResourcesResponse, ServerErrorResponse>({
    queryFn: () => listResources(params),
    queryKey: learningResourceKeys.list(params),
    ...options,
  });
};
