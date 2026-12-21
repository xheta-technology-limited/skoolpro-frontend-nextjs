import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { StandardsCoverage } from "../types/api/standards-coverage";
import { syllabusVersionKeys } from "./query-keys";

/** Fetch one set's standards coverage for one syllabus version. */
export const getStandardsCoverage = (
  versionId: string,
  standardSetId: string
): Promise<StandardsCoverage> => {
  return api.get(`syllabus-versions/${versionId}/standards-coverage`, {
    params: { standard_set_id: standardSetId },
  });
};

/** Query hook for the coverage; idle until both ids are available. */
export const useGetStandardsCoverage = (
  versionId?: string,
  standardSetId?: string,
  options?: Partial<UseQueryOptions<StandardsCoverage, ServerErrorResponse>>
) => {
  return useQuery<StandardsCoverage, ServerErrorResponse>({
    queryFn: () =>
      getStandardsCoverage(versionId as string, standardSetId as string),
    queryKey: syllabusVersionKeys.coverage(
      versionId ?? "",
      standardSetId ?? ""
    ),
    enabled: Boolean(versionId && standardSetId),
    ...options,
  });
};
