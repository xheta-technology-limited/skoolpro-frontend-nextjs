import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CreateTopicFormData } from "../schemas/create-topic-schema";
import { SyllabusTopicNode } from "../types/api/syllabus-topic";
import { syllabusKeys } from "./query-keys";

/** The update response has no `subtopics`, like the create response. */
export type UpdateTopicResponse = Omit<SyllabusTopicNode, "subtopics">;

type UpdateTopicPayload = {
  title: string;
  code: string | null;
  description: string | null;
  suggested_term_index: number | null;
  suggested_periods: number | null;
};

type UpdateTopicVariables = {
  topicId: string;
  data: CreateTopicFormData;
};

/** Empty form fields map to `null`, which the API accepts. */
const toTextOrNull = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const toNumberOrNull = (value?: string) => {
  if (value === undefined || value.trim() === "") return null;
  return Number(value);
};

/**
 * Update a topic's content. `parent_id` and `sequence` are deliberately absent:
 * moving a topic uses the reorder endpoint.
 */
export const updateTopic = ({
  topicId,
  data,
}: UpdateTopicVariables): Promise<UpdateTopicResponse> => {
  const payload: UpdateTopicPayload = {
    title: data.title.trim(),
    code: toTextOrNull(data.code),
    description: toTextOrNull(data.description),
    suggested_term_index: toNumberOrNull(data.suggested_term_index),
    suggested_periods: toNumberOrNull(data.suggested_periods),
  };

  return api.patch(`curriculum-topics/${topicId}`, payload);
};

/** Mutation hook that updates a topic and refreshes the version tree. */
export const useUpdateTopic = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateTopicResponse,
    ServerErrorResponse,
    UpdateTopicVariables
  >({
    mutationFn: (variables) => {
      return updateTopic(variables);
    },
    onSuccess: () => {
      // Covers the version's tree and the list's `topics_count`.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
