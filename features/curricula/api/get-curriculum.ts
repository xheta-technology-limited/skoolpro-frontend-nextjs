import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { Curriculum } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

/** Fetch one curriculum with its scopes and syllabus count. */
export const getCurriculum = (id: string): Promise<Curriculum> => {
  return api.get(`curricula/${id}`);
};

/** Query hook for a single curriculum. */
export const useGetCurriculum = (
  id: string,
  options?: Partial<UseQueryOptions<Curriculum, ServerErrorResponse>>
) => {
  return useQuery<Curriculum, ServerErrorResponse>({
    queryFn: () => getCurriculum(id),
    queryKey: curriculumKeys.detail(id),
    ...options,
  });
};
