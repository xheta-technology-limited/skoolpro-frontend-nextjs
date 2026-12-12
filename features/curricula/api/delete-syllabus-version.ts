import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { syllabusKeys } from "./query-keys";

type DeleteSyllabusVersionVariables = {
  versionId: string;
};

/** Discard a draft with all its topics and objectives. */
export const deleteSyllabusVersion = ({
  versionId,
}: DeleteSyllabusVersionVariables): Promise<null> => {
  return api.delete(`syllabus-versions/${versionId}`);
};

/** Mutation hook that discards a draft and refreshes the syllabus. */
export const useDeleteSyllabusVersion = () => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, DeleteSyllabusVersionVariables>(
    {
      mutationFn: deleteSyllabusVersion,
      onSuccess: () => {
        // Clears the syllabus detail, version list, tree and coverage together.
        queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
      },
    }
  );
};
