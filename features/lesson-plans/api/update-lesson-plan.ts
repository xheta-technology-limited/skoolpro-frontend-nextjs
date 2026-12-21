import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import {
  LessonPlanDetail,
  UpdateLessonPlanPayload,
} from "../types/api/lesson-plan";
import { lessonPlanKeys } from "./query-keys";

type UpdateLessonPlanVariables = {
  planId: string;
  data: UpdateLessonPlanPayload;
};

/** Edit a draft or returned plan; sends the lock_version read last. */
export const updateLessonPlan = ({
  planId,
  data,
}: UpdateLessonPlanVariables): Promise<LessonPlanDetail> => {
  return api.patch(`lesson-plans/${planId}`, data);
};

/** Mutation hook for editing a plan; refreshes the plan and every list. */
export const useUpdateLessonPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<
    LessonPlanDetail,
    ServerErrorResponse,
    UpdateLessonPlanVariables
  >({
    mutationFn: (variables) => updateLessonPlan(variables),
    onSuccess: (plan) => {
      // Keep the open editor's plan (and lock_version) in step with the save.
      queryClient.setQueryData(lessonPlanKeys.detail(plan.id), plan);
      queryClient.invalidateQueries({ queryKey: lessonPlanKeys.all });
      queryClient.invalidateQueries({
        queryKey: lessonPlanKeys.detail(plan.id),
      });
    },
  });
};
