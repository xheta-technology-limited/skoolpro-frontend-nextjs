import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { learningResourceKeys } from "./query-keys";
import type { EditResourceFormData } from "../schemas/edit-resource-schema";
import { ServerErrorResponse } from "@/types/api";
import { LearningResource } from "../types/api/learning-resource";

type EditResourceVariables = {
  id: string;
  data: EditResourceFormData;
};

export const editResource = ({
  id,
  data,
}: EditResourceVariables): Promise<LearningResource> => {
  return api.patch(`learning-resources/${id}`, data);
};

export const useEditResource = () => {
  const queryClient = useQueryClient();

  return useMutation<
    LearningResource,
    ServerErrorResponse,
    EditResourceVariables
  >({
    mutationFn: (variables) => {
      return editResource(variables);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learningResourceKeys.all });
    },
  });
};
