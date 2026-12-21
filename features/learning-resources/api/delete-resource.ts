import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { learningResourceKeys } from "./query-keys";
import { ServerErrorResponse } from "@/types/api";

type DeleteResourceVariables = {
  id: string;
};

export const deleteResource = ({
  id,
}: DeleteResourceVariables): Promise<null> => {
  return api.delete(`learning-resources/${id}`);
};

export const useDeleteResource = () => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, DeleteResourceVariables>({
    mutationFn: deleteResource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learningResourceKeys.all });
    },
  });
};
