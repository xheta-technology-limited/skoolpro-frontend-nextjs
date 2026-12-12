import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CreateCurriculumFormData } from "../schemas/create-curriculum-schema";
import { Curriculum } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

/** Create a curriculum. */
export const createCurriculum = (
  data: CreateCurriculumFormData
): Promise<Curriculum> => {
  return api.post("curricula", data);
};

/** Mutation hook that creates a curriculum and refreshes curriculum queries. */
export const useCreateCurriculum = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Curriculum,
    ServerErrorResponse,
    CreateCurriculumFormData
  >({
    mutationFn: (data) => {
      return createCurriculum(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
