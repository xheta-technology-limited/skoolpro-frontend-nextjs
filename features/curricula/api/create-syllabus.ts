import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import type { CreateSyllabusFormData } from "../schemas/create-syllabus-schema";
import { Syllabus } from "../types/api/syllabus";
import { curriculumKeys, syllabusKeys } from "./query-keys";

/** Advisory flag returned when a syllabus is created outside the expected setup. */
export type SyllabusWarning = {
  code: string;
  message: string;
};

/** The endpoint returns `warnings` beside `data`, so the call must stay raw. */
export type CreateSyllabusResponse = {
  data: Syllabus;
  warnings: SyllabusWarning[];
};

type CreateSyllabusVariables = {
  curriculumId: string;
  data: CreateSyllabusFormData;
};

/** Add a syllabus for one subject at one level. */
export const createSyllabus = ({
  curriculumId,
  data,
}: CreateSyllabusVariables): Promise<CreateSyllabusResponse> => {
  return api.post(`curricula/${curriculumId}/syllabi`, data, { raw: true });
};

/** Mutation hook that adds a syllabus and refreshes the curriculum's syllabi. */
export const useCreateSyllabus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateSyllabusResponse,
    ServerErrorResponse,
    CreateSyllabusVariables
  >({
    mutationFn: (variables) => {
      return createSyllabus(variables);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: syllabusKeys.all });
      // Also refreshes the detail badge's syllabi_count and the list counts.
      queryClient.invalidateQueries({ queryKey: curriculumKeys.all });
    },
  });
};
