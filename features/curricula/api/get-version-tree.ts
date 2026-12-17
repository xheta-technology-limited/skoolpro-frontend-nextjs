import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { SyllabusVersionSummary } from "../types/api/syllabus";
import { SyllabusTopicNode } from "../types/api/syllabus-topic";
import { syllabusVersionKeys } from "./query-keys";

/** The whole version as a tree: topics, subtopics, objectives and prerequisites. */
export type SyllabusVersionTree = {
  version: SyllabusVersionSummary;
  topics: SyllabusTopicNode[];
};

/**
 * The API omits `subtopics` and `objectives` on leaf nodes, but the rest of
 * the app treats them as arrays. Fill them in once, at the boundary.
 */
function normalizeTopic(topic: SyllabusTopicNode): SyllabusTopicNode {
  return {
    ...topic,
    objectives: topic.objectives ?? [],
    subtopics: (topic.subtopics ?? []).map(normalizeTopic),
  };
}

/** Fetch one version's tree. */
export const getVersionTree = async (
  versionId: string
): Promise<SyllabusVersionTree> => {
  const tree = await api.get<SyllabusVersionTree>(
    `syllabus-versions/${versionId}/tree`
  );

  return {
    ...tree,
    topics: (tree.topics ?? []).map(normalizeTopic),
  };
};

/** Query hook for a version's tree; idle until a version id is available. */
export const useGetVersionTree = (
  versionId?: string,
  options?: Partial<UseQueryOptions<SyllabusVersionTree, ServerErrorResponse>>
) => {
  return useQuery<SyllabusVersionTree, ServerErrorResponse>({
    queryFn: () => getVersionTree(versionId as string),
    queryKey: syllabusVersionKeys.tree(versionId ?? ""),
    enabled: Boolean(versionId),
    ...options,
  });
};
