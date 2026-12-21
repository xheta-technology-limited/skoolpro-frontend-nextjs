import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import type {
  GenerateLessonPlanPayload,
  LessonPlanDetail,
} from "../types/api/lesson-plan";
import { lessonPlanKeys } from "./query-keys";

/** Draft a lesson plan with AI and save it as a draft. */
export const generateLessonPlan = (
  payload: GenerateLessonPlanPayload
): Promise<LessonPlanDetail> => {
  return api.post<LessonPlanDetail>("lesson-plans/generate", payload);
};

/** Mutation hook for AI drafting; refreshes lists and usage once settled. */
export const useGenerateLessonPlan = () => {
  const queryClient = useQueryClient();

  return useMutation<
    LessonPlanDetail,
    ServerErrorResponse,
    GenerateLessonPlanPayload
  >({
    mutationFn: (payload) => generateLessonPlan(payload),
    onSuccess: (plan) => {
      queryClient.setQueryData(lessonPlanKeys.detail(plan.id), plan);
      queryClient.invalidateQueries({ queryKey: lessonPlanKeys.lists });
    },
    onSettled: () => {
      // Failed drafts still count against usage; refresh either way.
      queryClient.invalidateQueries({ queryKey: lessonPlanKeys.aiUsage });
    },
  });
};
