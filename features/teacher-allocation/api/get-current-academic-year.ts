import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { teachingAllocationKeys } from "./query-keys";
import { CurrentAcademicYear } from "../types/api/get-current-academic-year-type";

export const getCurrentAcademicYear = (): Promise<CurrentAcademicYear> => {
  return api.get("academic-years/current");
};

export const useGetCurrentAcademicYear = (
  options?: Partial<UseQueryOptions<CurrentAcademicYear, ServerErrorResponse>>
) => {
  return useQuery<CurrentAcademicYear, ServerErrorResponse>({
    queryFn: getCurrentAcademicYear,
    queryKey: teachingAllocationKeys.currentAcademicYear(),
    ...options,
  });
};
