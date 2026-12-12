import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { LevelCurriculumOption } from "../types/api/level-curriculum";
import { curriculumKeys } from "./query-keys";

/** Fetch the curricula that apply to a level, for the curriculum picker. */
export const listLevelCurricula = (
  levelId: string
): Promise<LevelCurriculumOption[]> =>
  api.get(`education/levels/${levelId}/curricula`);

/** Query hook for a level's curriculum picker options. */
export const useListLevelCurricula = (
  levelId: string,
  options?: Partial<
    UseQueryOptions<LevelCurriculumOption[], ServerErrorResponse>
  >
) => {
  return useQuery<LevelCurriculumOption[], ServerErrorResponse>({
    queryFn: () => listLevelCurricula(levelId),
    queryKey: curriculumKeys.levelPicker(levelId),
    ...options,
  });
};
