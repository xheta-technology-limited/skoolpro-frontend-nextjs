import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { assignedSubjectKeys } from "./query-keys";
import { SubjectAssignmentBySubject } from "../types/api/list-assignments-by-subject-type";

export const listAssignmentsBySubject = (
  subject: string
): Promise<SubjectAssignmentBySubject[]> =>
  api.get(`subjects/${subject}/assignments`);

export const useListAssignmentsBySubject = (
  subject: string,
  options?: Partial<
    UseQueryOptions<SubjectAssignmentBySubject[], ServerErrorResponse>
  >
) => {
  return useQuery<SubjectAssignmentBySubject[], ServerErrorResponse>({
    queryFn: () => listAssignmentsBySubject(subject),
    queryKey: assignedSubjectKeys.bySubject(subject),
    ...options,
  });
};
