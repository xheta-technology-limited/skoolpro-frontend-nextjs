import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { UpdateCurriculumFormData } from "../schemas/update-curriculum-schema";
import { Curriculum } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

type UpdateCurriculumVariables = {
  curriculumId: string;
  data: UpdateCurriculumFormData;
};

/** Update a curriculum. Only the fields present in `data` are changed. */
export const updateCurriculum = ({
  curriculumId,
  data,
}: UpdateCurriculumVariables): Promise<Curriculum> => {
  return api.patch(`curricula/${curriculumId}`, data);
};

/** Mutation hook that updates a curriculum and refreshes curriculum queries. */
export const useUpdateCurriculum = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Curriculum,
    ServerErrorResponse,
    UpdateCurriculumVariables
  >({
    mutationFn: (variables) => {
      return updateCurriculum(variables);
    },
    onSuccess: () => {
      // Covers the list and the detail (key prefix).
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
