import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { teachingAllocationKeys } from "./query-keys";
import { ServerErrorResponse } from "@/types/api";
import type { CopyAllocationFormData } from "../schemas/copy-allocation-schema";
import { CopyAllocationResponse } from "../types/api/copy-allocation-type";

export const copyAllocation = (
  data: CopyAllocationFormData
): Promise<CopyAllocationResponse> => {
  return api.post("teaching-allocations/copy-year", data);
};

export const useCopyAllocation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CopyAllocationResponse,
    ServerErrorResponse,
    CopyAllocationFormData
  >({
    mutationFn: (data) => {
      return copyAllocation(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teachingAllocationKeys.all });
    },
  });
};
