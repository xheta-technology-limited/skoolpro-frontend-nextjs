import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import { lessonPlanKeys } from "./query-keys";

export type TeachingMethod = {
  value: string;
  label: string;
};

/** `meta.ai_generation_enabled` decides whether the AI entry points show. */
export type TeachingMethodsResponse = {
  data: TeachingMethod[];
  meta: {
    ai_generation_enabled: boolean;
  };
};

/** Teaching methods a plan can pick from, plus the school's AI add-on flag. */
export const getTeachingMethods = (): Promise<TeachingMethodsResponse> => {
  return api.get("lesson-plans/teaching-methods", { raw: true });
};

export const useTeachingMethods = (
  options?: Partial<
    UseQueryOptions<TeachingMethodsResponse, ServerErrorResponse>
  >
) => {
  return useQuery<TeachingMethodsResponse, ServerErrorResponse>({
    queryFn: getTeachingMethods,
    queryKey: lessonPlanKeys.teachingMethods,
    ...options,
  });
};
