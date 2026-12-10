import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { teachingAllocationKeys } from "./query-keys";
import { ServerErrorResponse } from "@/types/api";
import { TeachingAllocation } from "../types/api/list-allocations-type";

export const setLead = (allocationId: string): Promise<TeachingAllocation> => {
  return api.post(`teaching-allocations/${allocationId}/set-lead`, {});
};

export const useSetLead = (allocationId: string) => {
  const queryClient = useQueryClient();

  return useMutation<TeachingAllocation, ServerErrorResponse, void>({
    mutationFn: () => setLead(allocationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teachingAllocationKeys.all });
    },
  });
};
