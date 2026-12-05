import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { teachingAllocationKeys } from "./query-keys";
import { ListAllocationsResponse } from "../types/api/list-allocations-type";

export type ListAllocationsParams = {
  academic_year_id?: string;
  staff_id?: string;
  class_section_id?: string;
  subject_level_assignment_id?: string;
  role?: "lead" | "assistant";
  is_active?: 0 | 1;
  per_page?: number;
  page?: number;
  [key: string]: string | number | undefined;
};

export const listAllocations = (
  params?: ListAllocationsParams
): Promise<ListAllocationsResponse> => {
  return api.get("teaching-allocations", { params, raw: true });
};

export const useListAllocations = (
  params?: ListAllocationsParams,
  options?: Partial<
    UseQueryOptions<ListAllocationsResponse, ServerErrorResponse>
  >
) => {
  return useQuery<ListAllocationsResponse, ServerErrorResponse>({
    queryFn: () => listAllocations(params),
    queryKey: teachingAllocationKeys.list(params),
    ...options,
  });
};
