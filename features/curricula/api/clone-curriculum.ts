import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CloneCurriculumFormData } from "../schemas/clone-curriculum-schema";
import { Curriculum } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

type CloneCurriculumVariables = {
  curriculumId: string;
  data: CloneCurriculumFormData;
};

/**
 * Copy a curriculum into a new revision. Scopes come across (never primary) and
 * each syllabus is copied with its published version as a draft.
 */
export const cloneCurriculum = ({
  curriculumId,
  data,
}: CloneCurriculumVariables): Promise<Curriculum> => {
  return api.post(`curricula/${curriculumId}/clone`, data);
};

/** Mutation hook that clones a curriculum and refreshes curriculum queries. */
export const useCloneCurriculum = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Curriculum,
    ServerErrorResponse,
    CloneCurriculumVariables
  >({
    mutationFn: (variables) => {
      return cloneCurriculum(variables);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
