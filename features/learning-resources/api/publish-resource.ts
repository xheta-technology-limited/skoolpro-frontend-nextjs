import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { learningResourceKeys } from "./query-keys";
import { ServerErrorResponse } from "@/types/api";
import { LearningResource } from "../types/api/learning-resource";

export const publishResource = (id: string): Promise<LearningResource> => {
  return api.post(`learning-resources/${id}/publish`);
};

export const usePublishResource = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation<LearningResource, ServerErrorResponse>({
    mutationFn: () => {
      return publishResource(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learningResourceKeys.all });
    },
  });
};
