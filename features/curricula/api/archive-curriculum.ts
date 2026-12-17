import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { CurriculumWithoutScopes } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

type ArchiveCurriculumVariables = {
  curriculumId: string;
};

/** Archive a curriculum; archiving twice is harmless. */
export const archiveCurriculum = ({
  curriculumId,
}: ArchiveCurriculumVariables): Promise<CurriculumWithoutScopes> => {
  return api.post(`curricula/${curriculumId}/archive`, {});
};

/** Mutation hook that archives a curriculum and refreshes curriculum queries. */
export const useArchiveCurriculum = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CurriculumWithoutScopes,
    ServerErrorResponse,
    ArchiveCurriculumVariables
  >({
    mutationFn: (variables) => {
      return archiveCurriculum(variables);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
