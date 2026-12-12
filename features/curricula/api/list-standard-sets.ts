import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import {
  StandardSet,
  StandardSetSource,
} from "../types/api/standard-set";
import { standardSetKeys } from "./query-keys";

export type ListStandardSetsParams = {
  framework?: string;
  subject_id?: string;
  source?: StandardSetSource;
  active?: boolean;
};

/** Fetch the school's standard sets, ordered by name. Not paginated. */
export const listStandardSets = (
  params?: ListStandardSetsParams
): Promise<StandardSet[]> => {
  const searchParams = new URLSearchParams();

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) continue;

      // Laravel's boolean rule accepts 1/0, not the strings "true"/"false".
      if (typeof value === "boolean") {
        searchParams.set(key, value ? "1" : "0");
        continue;
      }

      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return api.get(`standard-sets${query ? `?${query}` : ""}`);
};

/** Query hook for the standard sets list, keyed by every request param. */
export const useListStandardSets = (
  params?: ListStandardSetsParams,
  options?: Partial<UseQueryOptions<StandardSet[], ServerErrorResponse>>
) => {
  return useQuery<StandardSet[], ServerErrorResponse>({
    queryFn: () => listStandardSets(params),
    queryKey: standardSetKeys.filtered(params),
    ...options,
  });
};
