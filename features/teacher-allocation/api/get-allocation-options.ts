import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { teachingAllocationKeys } from "./query-keys";
import { GetAllocationOptionsResponse } from "../types/api/get-allocation-options-type";

export type GetAllocationOptionsParams = {
  academic_year_id?: string;
};

export const getAllocationOptions = (
  params?: GetAllocationOptionsParams
): Promise<GetAllocationOptionsResponse> => {
  return api.get("teaching-allocations/options", { params });
};

export const useGetAllocationOptions = (
  params?: GetAllocationOptionsParams,
  options?: Partial<
    UseQueryOptions<GetAllocationOptionsResponse, ServerErrorResponse>
  >
) => {
  return useQuery<GetAllocationOptionsResponse, ServerErrorResponse>({
    queryFn: () => getAllocationOptions(params),
    queryKey: teachingAllocationKeys.options(params),
    ...options,
  });
};
