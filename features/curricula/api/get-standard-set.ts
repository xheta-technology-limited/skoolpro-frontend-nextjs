import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { StandardSetDetail } from "../types/api/standard-set";
import { standardSetKeys } from "./query-keys";

/** Fetch one standard set with its standards as a tree. */
export const getStandardSet = (id: string): Promise<StandardSetDetail> => {
  return api.get(`standard-sets/${id}`);
};

/** Query hook for a single standard set. */
export const useGetStandardSet = (
  id: string,
  options?: Partial<UseQueryOptions<StandardSetDetail, ServerErrorResponse>>
) => {
  return useQuery<StandardSetDetail, ServerErrorResponse>({
    queryFn: () => getStandardSet(id),
    queryKey: standardSetKeys.detail(id),
    ...options,
  });
};
