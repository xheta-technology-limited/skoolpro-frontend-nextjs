import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { Syllabus } from "../types/api/syllabus";
import { syllabusKeys } from "./query-keys";

export type ListSyllabiParams = {
  subject_id?: string;
  education_level_id?: string;
};

/**
 * Fetch a curriculum's syllabi, ordered by level then subject name.
 * The endpoint is not paginated.
 */
export const listSyllabi = (
  curriculumId: string,
  params?: ListSyllabiParams
): Promise<Syllabus[]> => {
  const searchParams = new URLSearchParams();

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        searchParams.set(key, String(value));
      }
    }
  }

  const query = searchParams.toString();
  return api.get(
    `curricula/${curriculumId}/syllabi${query ? `?${query}` : ""}`
  );
};

/** Query hook for a curriculum's syllabi, keyed by every request param. */
export const useListSyllabi = (
  curriculumId: string,
  params?: ListSyllabiParams,
  options?: Partial<UseQueryOptions<Syllabus[], ServerErrorResponse>>
) => {
  return useQuery<Syllabus[], ServerErrorResponse>({
    queryFn: () => listSyllabi(curriculumId, params),
    queryKey: syllabusKeys.list(
      curriculumId,
      params?.subject_id,
      params?.education_level_id
    ),
    ...options,
  });
};
