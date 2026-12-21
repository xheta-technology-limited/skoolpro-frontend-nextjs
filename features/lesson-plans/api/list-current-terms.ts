import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import { AcademicTerm } from "../types/api/academic-term";
import { lessonPlanKeys } from "./query-keys";

/**
 * The terms of the current academic year, for the editor's Term picker. The
 * endpoint is scoped under `/lesson-plans`, so a teacher can read it without
 * the admin permission that gates `academic-years/current/terms`.
 */
export const listCurrentTerms = (): Promise<AcademicTerm[]> => {
  // Optional context for the picker: if the call fails the screen explains
  // itself inline instead of toasting.
  return api.get("lesson-plans/academic-terms", { silent: true });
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
