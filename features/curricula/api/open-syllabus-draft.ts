import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { SyllabusVersionSummary } from "../types/api/syllabus";
import { syllabusKeys, syllabusVersionKeys } from "./query-keys";

export type OpenSyllabusDraftPayload = {
  from_version_id?: string | null;
  blank?: boolean;
};

type OpenSyllabusDraftVariables = {
  syllabusId: string;
  data?: OpenSyllabusDraftPayload;
};

/**
 * Open a new draft. With no body it copies the current published version, or
 * starts empty when there is none.
 */
export const openSyllabusDraft = ({
  syllabusId,
  data,
}: OpenSyllabusDraftVariables): Promise<SyllabusVersionSummary> => {
  return api.post(`syllabi/${syllabusId}/versions`, data ?? {});
};

/** Mutation hook that opens a draft and refreshes the version history. */
export const useOpenSyllabusDraft = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SyllabusVersionSummary,
    ServerErrorResponse,
    OpenSyllabusDraftVariables
  >({
    mutationFn: (variables) => {
      return openSyllabusDraft(variables);
    },
    onSuccess: (_version, variables) => {
      queryClient.invalidateQueries({
        queryKey: syllabusVersionKeys.list(variables.syllabusId),
      });
      // Covers the syllabus payload (`draft_version`) and the syllabi list,
      // which shows "Draft open" for it.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
