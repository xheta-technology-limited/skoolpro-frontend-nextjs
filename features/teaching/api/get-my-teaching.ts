import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

import { MyTeaching } from "../types/api/my-teaching";
import { teachingKeys } from "./query-keys";

/**
 * The caller's allocations with their class sections, plus the current year and
 * term. Defaults to the current year and the term containing today.
 */
export const getMyTeaching = (): Promise<MyTeaching> => {
  return api.get("me/teaching");
};

/** Query hook for the caller's teaching context. */
export const useGetMyTeaching = (
  options?: Partial<UseQueryOptions<MyTeaching, ServerErrorResponse>>
) => {
  return useQuery<MyTeaching, ServerErrorResponse>({
    queryFn: getMyTeaching,
    queryKey: teachingKeys.mine,
    ...options,
  });
};
