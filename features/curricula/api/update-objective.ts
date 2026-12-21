import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CreateObjectiveFormData } from "../schemas/create-objective-schema";
import { SyllabusObjective } from "../types/api/syllabus-topic";
import { syllabusKeys } from "./query-keys";

type UpdateObjectivePayload = {
  statement: string;
  type: string | null;
  bloom_level: string | null;
  standard_code: string | null;
};

type UpdateObjectiveVariables = {
  objectiveId: string;
  data: CreateObjectiveFormData;
};

/** Empty form fields map to `null`, which the API accepts. */
const toTextOrNull = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/** Update a learning objective. */
export const updateObjective = ({
  objectiveId,
  data,
}: UpdateObjectiveVariables): Promise<SyllabusObjective> => {
  const payload: UpdateObjectivePayload = {
    statement: data.statement.trim(),
    type: toTextOrNull(data.type),
    bloom_level: toTextOrNull(data.bloom_level),
    standard_code: toTextOrNull(data.standard_code),
  };

  return api.patch(`learning-objectives/${objectiveId}`, payload);
};

/** Mutation hook that updates an objective and refreshes the version tree. */
export const useUpdateObjective = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SyllabusObjective,
    ServerErrorResponse,
    UpdateObjectiveVariables
  >({
    mutationFn: (variables) => {
      return updateObjective(variables);
    },
    onSuccess: () => {
      // Covers the version's tree and objective counts.
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
    },
  });
};
