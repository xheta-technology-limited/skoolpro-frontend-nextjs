import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CreateTopicFormData } from "../schemas/create-topic-schema";
import { SyllabusTopicNode } from "../types/api/syllabus-topic";
import { syllabusKeys } from "./query-keys";

/** A newly created topic has no `subtopics` key yet. */
export type CreateTopicResponse = Omit<SyllabusTopicNode, "subtopics">;

type CreateTopicPayload = {
  title: string;
  code: string | null;
  description: string | null;
  parent_id: string | null;
  suggested_term_index: number | null;
  suggested_periods: number | null;
};

type CreateTopicVariables = {
  versionId: string;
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

/** Add a topic, or a subtopic when `parent_id` is set. */
export const createTopic = ({
  versionId,
  data,
}: CreateTopicVariables): Promise<CreateTopicResponse> => {
  const payload: CreateTopicPayload = {
    title: data.title.trim(),
    code: toTextOrNull(data.code),
    description: toTextOrNull(data.description),
    parent_id: data.parent_id ?? null,
    suggested_term_index: toNumberOrNull(data.suggested_term_index),
    suggested_periods: toNumberOrNull(data.suggested_periods),
  };

  return api.post(`syllabus-versions/${versionId}/topics`, payload);
};

/** Mutation hook that adds a topic and refreshes the version tree and counts. */
export const useCreateTopic = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateTopicResponse,
    ServerErrorResponse,
    CreateTopicVariables
  >({
    mutationFn: (variables) => {
      return createTopic(variables);
    },
    onSuccess: () => {
      // Covers the version's tree and the list's `topics_count`.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
