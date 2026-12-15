import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { syllabusKeys } from "./query-keys";

type DeleteSyllabusVariables = {
  syllabusId: string;
};

/**
 * Remove a syllabus. The API only allows it until a version has been
 * published; after that the curriculum has to be archived instead.
 */
export const deleteSyllabus = ({
  syllabusId,
}: DeleteSyllabusVariables): Promise<null> => {
  return api.delete(`syllabi/${syllabusId}`);
};

/** Mutation hook that removes a syllabus and refreshes the syllabus lists. */
export const useDeleteSyllabus = () => {
  const queryClient = useQueryClient();

  return useMutation<null, ServerErrorResponse, DeleteSyllabusVariables>({
    mutationFn: deleteSyllabus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
