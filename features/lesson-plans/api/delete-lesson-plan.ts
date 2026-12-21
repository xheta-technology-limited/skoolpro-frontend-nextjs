import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import { lessonPlanKeys } from "./query-keys";

/** Remove a draft or returned plan. The endpoint returns 204 No Content. */
export const deleteLessonPlan = (planId: string): Promise<void> => {
  return api.delete(`lesson-plans/${planId}`);
};

/** Mutation hook for deleting a plan; refreshes every list on success. */
export const useDeleteLessonPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ServerErrorResponse, string>({
    mutationFn: (planId) => deleteLessonPlan(planId),
    onSuccess: (_data, planId) => {
      queryClient.removeQueries({ queryKey: lessonPlanKeys.detail(planId) });
      queryClient.invalidateQueries({ queryKey: lessonPlanKeys.lists });
    },
  });
};
