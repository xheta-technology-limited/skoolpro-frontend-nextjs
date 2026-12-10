import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { teachingAllocationKeys } from "./query-keys";
import type { UpdateAllocationFormData } from "../schemas/update-allocation-schema";
import { ServerErrorResponse } from "@/types/api";
import { TeachingAllocation } from "../types/api/list-allocations-type";

type UpdateAllocationVariables = {
  allocationId: string;
  data: UpdateAllocationFormData;
};

export const updateAllocation = ({
  allocationId,
  data,
}: UpdateAllocationVariables): Promise<TeachingAllocation> => {
  return api.patch(`teaching-allocations/${allocationId}`, data);
};

export const useUpdateAllocation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    TeachingAllocation,
    ServerErrorResponse,
    UpdateAllocationVariables
  >({
    mutationFn: (variables) => {
      return updateAllocation(variables);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teachingAllocationKeys.all });
    },
  });
};
