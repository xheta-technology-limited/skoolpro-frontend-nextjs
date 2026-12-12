import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { Syllabus } from "../types/api/syllabus";
import { syllabusKeys } from "./query-keys";

/** Fetch one syllabus with its current and draft versions. */
export const getSyllabus = (syllabusId: string): Promise<Syllabus> => {
  return api.get(`syllabi/${syllabusId}`);
};

/** Query hook for a single syllabus. */
export const useGetSyllabus = (
  syllabusId: string,
  options?: Partial<UseQueryOptions<Syllabus, ServerErrorResponse>>
) => {
  return useQuery<Syllabus, ServerErrorResponse>({
    queryFn: () => getSyllabus(syllabusId),
    queryKey: syllabusKeys.detail(syllabusId),
    ...options,
  });
};
