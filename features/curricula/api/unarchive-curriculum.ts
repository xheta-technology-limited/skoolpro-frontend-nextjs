import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { CurriculumWithoutScopes } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

type UnarchiveCurriculumVariables = {
  curriculumId: string;
};

/** Restore an archived curriculum; primary flags are not restored. */
export const unarchiveCurriculum = ({
  curriculumId,
}: UnarchiveCurriculumVariables): Promise<CurriculumWithoutScopes> => {
  return api.post(`curricula/${curriculumId}/unarchive`, {});
};

/** Mutation hook that unarchives a curriculum and refreshes curriculum queries. */
export const useUnarchiveCurriculum = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CurriculumWithoutScopes,
    ServerErrorResponse,
    UnarchiveCurriculumVariables
  >({
    mutationFn: (variables) => {
      return unarchiveCurriculum(variables);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
