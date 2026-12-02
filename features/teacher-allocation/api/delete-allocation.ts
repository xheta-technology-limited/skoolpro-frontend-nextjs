import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { teachingAllocationKeys } from "./query-keys";
import { ServerErrorResponse } from "@/types/api";

type DeleteAllocationVariables = {
  allocationId: string;
};

export const deleteAllocation = ({
  allocationId,
}: DeleteAllocationVariables): Promise<void> => {
  return api.delete(`teaching-allocations/${allocationId}`);
};

export const useDeleteAllocation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ServerErrorResponse, DeleteAllocationVariables>({
    mutationFn: deleteAllocation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teachingAllocationKeys.all });
    },
  });
};
