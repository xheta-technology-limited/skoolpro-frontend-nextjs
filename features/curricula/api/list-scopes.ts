import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { CurriculumScope } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

/** Fetch the stages (and single levels) one curriculum covers. */
export const listScopes = (curriculumId: string): Promise<CurriculumScope[]> =>
  api.get(`curricula/${curriculumId}/scopes`);

/** Query hook for a curriculum's scopes. */
export const useListScopes = (
  curriculumId: string,
  options?: Partial<UseQueryOptions<CurriculumScope[], ServerErrorResponse>>
) => {
  return useQuery<CurriculumScope[], ServerErrorResponse>({
    queryFn: () => listScopes(curriculumId),
    queryKey: curriculumKeys.scopes(curriculumId),
    ...options,
  });
};
