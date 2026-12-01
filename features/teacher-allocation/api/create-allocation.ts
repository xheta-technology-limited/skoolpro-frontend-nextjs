import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { teachingAllocationKeys } from "./query-keys";
import { ServerErrorResponse } from "@/types/api";
import type { CreateAllocationFormData } from "../schemas/create-allocation-schema";
import { TeachingAllocation } from "../types/api/list-allocations-type";

export type CreateAllocationWarning = {
  code: string;
  message: string;
};

export type CreateAllocationResponse = {
  data: TeachingAllocation;
  warnings: CreateAllocationWarning[];
};

export const createAllocation = (
  data: CreateAllocationFormData
): Promise<CreateAllocationResponse> => {
  return api.post("teaching-allocations", data, { raw: true });
};

export const useCreateAllocation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateAllocationResponse,
    ServerErrorResponse,
    CreateAllocationFormData
  >({
    mutationFn: (data) => {
      return createAllocation(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teachingAllocationKeys.all });
    },
  });
};
