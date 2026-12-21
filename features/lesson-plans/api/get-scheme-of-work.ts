import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import { SchemeOfWork } from "../types/api/scheme-of-work";
import { lessonPlanKeys } from "./query-keys";

/**
 * One scheme of work with its entries, used for the "Scheme entry" picker.
 * Needs `academics.schemes-of-work.view`, so the picker only asks for it once an
 * allocation actually has a scheme, and hides itself when the call fails.
 */
export const getSchemeOfWork = (schemeId: string): Promise<SchemeOfWork> => {
  return api.get<SchemeOfWork>(`schemes-of-work/${schemeId}`);
};

/** Query hook for a scheme; idle until a scheme id is available. */
export const useSchemeOfWork = (
  schemeId?: string,
  options?: Partial<UseQueryOptions<SchemeOfWork, ServerErrorResponse>>
) => {
  return useQuery<SchemeOfWork, ServerErrorResponse>({
    queryFn: () => getSchemeOfWork(schemeId as string),
    queryKey: lessonPlanKeys.scheme(schemeId ?? ""),
    enabled: Boolean(schemeId),
    ...options,
  });
};
