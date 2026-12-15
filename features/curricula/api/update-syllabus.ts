import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { UpdateSyllabusFormData } from "../schemas/update-syllabus-schema";
import { Syllabus } from "../types/api/syllabus";
import { syllabusKeys } from "./query-keys";

type UpdateSyllabusVariables = {
  syllabusId: string;
  data: UpdateSyllabusFormData;
};

/**
 * Change a syllabus's title. Subject, level and curriculum are immutable; an
 * empty title sends null, which restores the default title.
 */
export const updateSyllabus = ({
  syllabusId,
  data,
}: UpdateSyllabusVariables): Promise<Syllabus> => {
  const title = data.title.trim();

  return api.patch(`syllabi/${syllabusId}`, { title: title ? title : null });
};

/** Mutation hook that renames a syllabus and refreshes the syllabus lists. */
export const useUpdateSyllabus = () => {
  const queryClient = useQueryClient();

  return useMutation<Syllabus, ServerErrorResponse, UpdateSyllabusVariables>({
    mutationFn: (variables) => {
      return updateSyllabus(variables);
    },
    onSuccess: () => {
      // Covers every curriculum's syllabus list and the syllabus detail.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
