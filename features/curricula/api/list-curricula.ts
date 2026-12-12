import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { PaginationMeta, ServerErrorResponse } from "@/types/api";
import { Curriculum } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

interface CurriculaResponse {
  data: Curriculum[];
  meta: PaginationMeta;
}

export type ListCurriculaParams = {
  framework?: string;
  include_archived?: boolean;
  search?: string;
  page?: number;
  per_page?: number;
};

/**
 * Fetch a paginated list of curricula. Archived curricula are only included
 * when `include_archived` is true, which the API expects as `1`.
 */
export const listCurricula = (
  params?: ListCurriculaParams
): Promise<CurriculaResponse> => {
  const searchParams = new URLSearchParams();

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) continue;

      if (key === "include_archived") {
        if (value) searchParams.set(key, "1");
        continue;
      }

      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return api.get(`curricula${query ? `?${query}` : ""}`, { raw: true });
};

/** Query hook for the curricula list, keyed by every request param. */
export const useListCurricula = (
  params?: ListCurriculaParams,
  options?: Partial<UseQueryOptions<CurriculaResponse, ServerErrorResponse>>
) => {
  return useQuery<CurriculaResponse, ServerErrorResponse>({
    queryFn: () => listCurricula(params),
    queryKey: curriculumKeys.filtered(
      params?.search,
      params?.framework,
      params?.include_archived,
      params?.page,
      params?.per_page
    ),
    ...options,
  });
};
