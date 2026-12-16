import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { PaginationMeta, ServerErrorResponse } from "@/types/api";
import { learningResourceKeys } from "./query-keys";
import { LearningResource } from "../types/api/learning-resource";

interface LearningResourcesResponse {
  data: LearningResource[];
  meta: PaginationMeta;
}

export type ListLearningResourcesParams = {
  search?: string;
  page?: number;
  [key: string]: string | number | undefined;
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
    queryKey: params?.search
      ? learningResourceKeys.filtered(params.search, params.page)
      : params?.page !== undefined
      ? learningResourceKeys.byPage(params.page)
      : learningResourceKeys.all,
    ...options,
  });
};
