import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { SyllabusVersionSummary } from "../types/api/syllabus";
import { syllabusKeys } from "./query-keys";

/** How the next version number is derived from the published one. */
export type VersionBump = "minor" | "major";

type PublishSyllabusVersionVariables = {
  versionId: string;
  bump?: VersionBump;
};

/**
 * Publish a draft as the next version. The previous published version becomes
 * `superseded`; schemes pinned to it keep using it.
 */
export const publishSyllabusVersion = ({
  versionId,
  bump = "minor",
}: PublishSyllabusVersionVariables): Promise<SyllabusVersionSummary> => {
  return api.post(`syllabus-versions/${versionId}/publish`, { bump });
};

/** Mutation hook that publishes a draft and refreshes the syllabus. */
export const usePublishSyllabusVersion = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SyllabusVersionSummary,
    ServerErrorResponse,
    PublishSyllabusVersionVariables
  >({
    mutationFn: publishSyllabusVersion,
    onSuccess: () => {
      // Clears the syllabus detail, version list, tree and coverage together.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
