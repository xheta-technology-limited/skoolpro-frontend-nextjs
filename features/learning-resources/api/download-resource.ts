import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { learningResourceKeys } from "./query-keys";
import { ServerErrorResponse } from "@/types/api";

export const downloadResource = (id: string): Promise<null> => {
  return api.post(`learning-resources/${id}/download`, {});
};

export const useDownloadResource = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse>({
    mutationFn: () => {
      return downloadResource(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learningResourceKeys.all });
    },
  });
};
