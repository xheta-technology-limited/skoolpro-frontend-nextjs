import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import { AcademicTerm } from "../types/api/academic-term";
import { lessonPlanKeys } from "./query-keys";

/**
 * The terms of the current academic year. `/me/teaching` leaves
 * `academic_term` empty when today falls between terms, so the editor falls
 * back to this list and lets the teacher pick the term they're planning for.
 *
 * The same endpoint is called from `features/academic-year`; this is a copy so
 * the lesson-plan feature doesn't import across a feature boundary.
 */
export const listCurrentTerms = (): Promise<AcademicTerm[]> => {
  // Optional context for the term picker: a role without the admin permission
  // gets 403 here, and the screen explains itself inline instead of toasting.
  return api.get("academic-years/current/terms", { silent: true });
};

/** Query hook for the current year's terms. */
export const useListCurrentTerms = (
  options?: Partial<UseQueryOptions<AcademicTerm[], ServerErrorResponse>>
) => {
  return useQuery<AcademicTerm[], ServerErrorResponse>({
    queryFn: listCurrentTerms,
    queryKey: lessonPlanKeys.currentTerms,
    ...options,
  });
};
