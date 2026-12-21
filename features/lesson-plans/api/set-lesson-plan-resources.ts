import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import type { LessonPlanDetail } from "../types/api/lesson-plan";
import { lessonPlanKeys } from "./query-keys";

type SetLessonPlanResourcesVariables = {
  planId: string;
  resourceIds: string[];
};

/**
 * Replace the ordered learning resources linked to a plan. The backend accepts
 * published resources only, up to 30, while the plan is draft or returned.
 */
export const setLessonPlanResources = ({
  planId,
  resourceIds,
}: SetLessonPlanResourcesVariables): Promise<LessonPlanDetail> => {
  return api.put(`lesson-plans/${planId}/resources`, {
    resource_ids: resourceIds,
  });
};

/** Mutation hook for linking, reordering or unlinking a plan's resources. */
export const useSetLessonPlanResources = () => {
  const queryClient = useQueryClient();

  return useMutation<
    LessonPlanDetail,
    ServerErrorResponse,
    SetLessonPlanResourcesVariables
  >({
    mutationFn: (variables) => setLessonPlanResources(variables),
    onSuccess: async (plan) => {
      // An in-flight GET started before this PUT could land afterwards and
      // overwrite the linked resources with the old set.
      await queryClient.cancelQueries({
        queryKey: lessonPlanKeys.detail(plan.id),
      });
      queryClient.setQueryData(lessonPlanKeys.detail(plan.id), plan);
    },
  });
};
