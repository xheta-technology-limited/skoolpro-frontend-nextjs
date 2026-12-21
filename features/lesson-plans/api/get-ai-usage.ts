import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import type { AiUsage } from "../types/api/ai-usage";
import { lessonPlanKeys } from "./query-keys";

/** The caller's AI draft usage and provider state. */
export const getAiUsage = (): Promise<AiUsage> => {
  // Usage is supporting context; a failure shows inline instead of toasting.
  return api.get<AiUsage>("lesson-plans/ai-usage", { silent: true });
};

/** Query hook for the AI usage card on the Draft with AI page. */
export const useGetAiUsage = (
  options?: Partial<UseQueryOptions<AiUsage, ServerErrorResponse>>
) => {
  return useQuery<AiUsage, ServerErrorResponse>({
    queryFn: getAiUsage,
    queryKey: lessonPlanKeys.aiUsage,
    ...options,
  });
};
