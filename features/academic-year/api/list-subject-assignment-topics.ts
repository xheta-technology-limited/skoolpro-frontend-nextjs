import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { assignedSubjectKeys } from "./query-keys";
import { SubjectAssignmentTopicsResponse } from "../types/api/list-subject-assignment-topics-type";

export const listSubjectAssignmentTopics = (
  assignment: string
): Promise<SubjectAssignmentTopicsResponse> =>
  api.get(`subject-assignments/${assignment}/topics`);

export const useListSubjectAssignmentTopics = (
  assignment: string,
  options?: Partial<
    UseQueryOptions<SubjectAssignmentTopicsResponse, ServerErrorResponse>
  >
) => {
  return useQuery<SubjectAssignmentTopicsResponse, ServerErrorResponse>({
    queryFn: () => listSubjectAssignmentTopics(assignment),
    queryKey: assignedSubjectKeys.topics(assignment),
    ...options,
  });
};
