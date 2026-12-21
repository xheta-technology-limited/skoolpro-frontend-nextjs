import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import {
  CreateLessonPlanPayload,
  LessonPlanDetail,
} from "../types/api/lesson-plan";
import { lessonPlanKeys } from "./query-keys";

/** Create a plan. The backend saves it as a draft. */
export const createLessonPlan = (
  payload: CreateLessonPlanPayload
): Promise<LessonPlanDetail> => {
  return api.post<LessonPlanDetail>("lesson-plans", payload);
};

/** Mutation hook for creating a plan; refreshes every list once it lands. */
export const useCreateLessonPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<
    LessonPlanDetail,
    ServerErrorResponse,
    CreateLessonPlanPayload
  >({
    mutationFn: (payload) => createLessonPlan(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: lessonPlanKeys.all });
    },
  });
};
