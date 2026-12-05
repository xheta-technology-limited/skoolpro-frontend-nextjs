import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { teachingAllocationKeys } from "./query-keys";
import { ListAllocationsGridResponse } from "../types/api/list-allocations-grid-type";

export type ListAllocationsGridParams = {
  education_level_id: string;
  academic_year_id?: string;
};

export const listAllocationsGrid = (
  params: ListAllocationsGridParams
): Promise<ListAllocationsGridResponse> => {
  return api.get("teaching-allocations/grid", { params });
};

export const useListAllocationsGrid = (
  params: ListAllocationsGridParams,
  options?: Partial<
    UseQueryOptions<ListAllocationsGridResponse, ServerErrorResponse>
  >
) => {
  return useQuery<ListAllocationsGridResponse, ServerErrorResponse>({
    queryFn: () => listAllocationsGrid(params),
    queryKey: teachingAllocationKeys.grid(params),
    ...options,
  });
};
