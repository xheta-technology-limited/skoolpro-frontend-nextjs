import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { CurriculumScope } from "../types/api/curriculum";
import { curriculumKeys } from "./query-keys";

/** Body for adding a scope; `education_level_id: null` covers the whole stage. */
export type CreateScopePayload = {
  education_stage_id: string;
  education_level_id: string | null;
  is_primary: boolean;
};

type CreateScopeVariables = {
  curriculumId: string;
  data: CreateScopePayload;
};

/** Attach the curriculum to a stage, or override a single level within it. */
export const createScope = ({
  curriculumId,
  data,
}: CreateScopeVariables): Promise<CurriculumScope> => {
  return api.post(`curricula/${curriculumId}/scopes`, data);
};

/** Mutation hook that adds a scope and refreshes the curriculum's scopes. */
export const useCreateScope = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CurriculumScope,
    ServerErrorResponse,
    CreateScopeVariables
  >({
    mutationFn: (variables) => {
      return createScope(variables);
    },
    onSuccess: (_scope, variables) => {
      queryClient.invalidateQueries({
        queryKey: curriculumKeys.scopes(variables.curriculumId),
      });
      // Refreshes the detail's embedded scopes, the tab count and the list rows.
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
