import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { teachingAllocationKeys } from "./query-keys";
import { RecommendedTeacher } from "../types/api/get-recommended-teachers-type";

export type GetRecommendedTeachersParams = {
  class_section_id: string;
};

export const getRecommendedTeachers = (
  assignment: string,
  params: GetRecommendedTeachersParams
): Promise<RecommendedTeacher[]> => {
  return api.get(`subject-assignments/${assignment}/suggested-teachers`, {
    params,
  });
};

export const useGetRecommendedTeachers = (
  assignment: string,
  params: GetRecommendedTeachersParams,
  options?: Partial<UseQueryOptions<RecommendedTeacher[], ServerErrorResponse>>
) => {
  return useQuery<RecommendedTeacher[], ServerErrorResponse>({
    queryFn: () => getRecommendedTeachers(assignment, params),
    queryKey: teachingAllocationKeys.recommendedTeachers(assignment, params),
    ...options,
  });
};
