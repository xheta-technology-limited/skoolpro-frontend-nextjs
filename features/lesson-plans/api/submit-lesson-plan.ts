import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import { LessonPlanDetail } from "../types/api/lesson-plan";
import { lessonPlanKeys } from "./query-keys";

/** Send a draft or returned plan for review. */
export const submitLessonPlan = (planId: string): Promise<LessonPlanDetail> => {
  return api.post<LessonPlanDetail>(`lesson-plans/${planId}/submit`, {});
};

/** Mutation hook for submitting a plan; refreshes the list and the plan. */
export const useSubmitLessonPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<LessonPlanDetail, ServerErrorResponse, string>({
    mutationFn: (planId) => submitLessonPlan(planId),
    onSuccess: (plan) => {
      queryClient.invalidateQueries({ queryKey: lessonPlanKeys.all });
      queryClient.invalidateQueries({
        queryKey: lessonPlanKeys.detail(plan.id),
      });
    },
  });
};
