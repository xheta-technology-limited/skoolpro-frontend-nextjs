import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { SyllabusVersionSummary } from "../types/api/syllabus";
import { syllabusVersionKeys } from "./query-keys";

/**
 * Every version of a syllabus: the draft first, then the rest.
 * The endpoint is not paginated.
 */
export const listSyllabusVersions = (
  syllabusId: string
): Promise<SyllabusVersionSummary[]> => {
  return api.get(`syllabi/${syllabusId}/versions`);
};

/** Query hook for a syllabus's version history. */
export const useListSyllabusVersions = (
  syllabusId: string,
  options?: Partial<
    UseQueryOptions<SyllabusVersionSummary[], ServerErrorResponse>
  >
) => {
  return useQuery<SyllabusVersionSummary[], ServerErrorResponse>({
    queryFn: () => listSyllabusVersions(syllabusId),
    queryKey: syllabusVersionKeys.list(syllabusId),
    ...options,
  });
};
