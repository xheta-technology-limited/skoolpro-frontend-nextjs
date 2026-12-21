import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import {
  LessonPlanListResponse,
  LessonPlanStatus,
} from "../types/api/lesson-plan";
import { lessonPlanKeys } from "./query-keys";

export type ListLessonPlansParams = {
  /** True = plans the caller created or that belong to their allocations. */
  mine?: boolean;
  status?: LessonPlanStatus;
  class_section_id?: string;
  /** Teaching week, 1–52. */
  week?: number;
  page?: number;
  per_page?: number;
};

/**
 * List the plans the caller may see, most recently updated first. The endpoint
 * is paginated, so the call stays raw to keep `meta.total` for the tab counts.
 */
export const listLessonPlans = (
  params: ListLessonPlansParams = {}
): Promise<LessonPlanListResponse> => {
  return api.get("lesson-plans", {
    raw: true,
    params: {
      // Sent as 1/0: the API reads `mine` as a boolean query flag.
      mine: params.mine === undefined ? undefined : params.mine ? 1 : 0,
      status: params.status,
      class_section_id: params.class_section_id,
      week: params.week,
      page: params.page,
      per_page: params.per_page,
    },
  });
};

/** Query hook for a filtered list, keyed by every request param. */
export const useListLessonPlans = (
  params: ListLessonPlansParams = {},
  options?: Partial<
    UseQueryOptions<LessonPlanListResponse, ServerErrorResponse>
  >
) => {
  return useQuery<LessonPlanListResponse, ServerErrorResponse>({
    queryFn: () => listLessonPlans(params),
    queryKey: lessonPlanKeys.list(params),
    ...options,
  });
};
