import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CreateObjectiveFormData } from "../schemas/create-objective-schema";
import { SyllabusObjective } from "../types/api/syllabus-topic";
import { syllabusKeys } from "./query-keys";

type CreateObjectivePayload = {
  statement: string;
  type: string | null;
  bloom_level: string | null;
  standard_code: string | null;
};

type CreateObjectiveVariables = {
  topicId: string;
  data: CreateObjectiveFormData;
};

/** Empty form fields map to `null`, which the API accepts. */
const toTextOrNull = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/** Add a learning objective to a topic or subtopic. */
export const createObjective = ({
  topicId,
  data,
}: CreateObjectiveVariables): Promise<SyllabusObjective> => {
  const payload: CreateObjectivePayload = {
    statement: data.statement.trim(),
    type: toTextOrNull(data.type),
    bloom_level: toTextOrNull(data.bloom_level),
    standard_code: toTextOrNull(data.standard_code),
  };

  return api.post(`curriculum-topics/${topicId}/objectives`, payload);
};

/** Mutation hook that adds an objective and refreshes the version tree. */
export const useCreateObjective = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SyllabusObjective,
    ServerErrorResponse,
    CreateObjectiveVariables
  >({
    mutationFn: (variables) => {
      return createObjective(variables);
    },
    onSuccess: () => {
      // Covers the version's tree and objective counts.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
