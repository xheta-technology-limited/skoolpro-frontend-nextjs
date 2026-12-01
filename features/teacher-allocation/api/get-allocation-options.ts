import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { teachingAllocationKeys } from "./query-keys";
import { GetAllocationOptionsResponse } from "../types/api/get-allocation-options-type";

export const getAllocationOptions =
  (): Promise<GetAllocationOptionsResponse> => {
    return api.get("teaching-allocations/options");
  };

export const useGetAllocationOptions = (
  options?: Partial<
    UseQueryOptions<GetAllocationOptionsResponse, ServerErrorResponse>
  >
) => {
  return useQuery<GetAllocationOptionsResponse, ServerErrorResponse>({
    queryFn: getAllocationOptions,
    queryKey: teachingAllocationKeys.options,
    ...options,
  });
};
