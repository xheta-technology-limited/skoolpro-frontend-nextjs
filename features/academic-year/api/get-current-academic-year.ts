import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { academicYearKeys } from "./query-keys";
import { AcademicYear } from "../types/api/academic-year";

export type CurrentAcademicYear = Omit<AcademicYear, "terms">;

export const getCurrentAcademicYear = (): Promise<CurrentAcademicYear> => {
  return api.get("academic-years/current");
};

export const useGetCurrentAcademicYear = (
  options?: Partial<UseQueryOptions<CurrentAcademicYear, ServerErrorResponse>>
) => {
  return useQuery<CurrentAcademicYear, ServerErrorResponse>({
    queryFn: getCurrentAcademicYear,
    queryKey: academicYearKeys.current,
    ...options,
  });
};
