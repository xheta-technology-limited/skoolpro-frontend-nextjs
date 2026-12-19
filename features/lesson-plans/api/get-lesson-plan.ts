import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import { LessonPlanDetail } from "../types/api/lesson-plan";
import { lessonPlanKeys } from "./query-keys";

/** One plan with its full content and review history. */
export const getLessonPlan = (planId: string): Promise<LessonPlanDetail> => {
  return api.get(`lesson-plans/${planId}`);
};

/** Query hook for a single plan; keyed by the plan id. */
export const useGetLessonPlan = (
  planId: string,
  options?: Partial<UseQueryOptions<LessonPlanDetail, ServerErrorResponse>>
) => {
  return useQuery<LessonPlanDetail, ServerErrorResponse>({
    queryFn: () => getLessonPlan(planId),
    queryKey: lessonPlanKeys.detail(planId),
    enabled: Boolean(planId),
    ...options,
  });
};
