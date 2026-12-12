import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";
import { StandardSet } from "../types/api/standard-set";
import { standardCatalogueKeys, standardSetKeys, syllabusVersionKeys } from "./query-keys";

export type InstallCatalogueMeta = {
  created: number;
  updated: number;
  restored: number;
  retired: number;
};

type InstallCatalogueResponse = {
  data: StandardSet;
  meta: InstallCatalogueMeta;
};

type InstallCatalogueVariables = {
  key: string;
};

/** Install or upgrade a shipped catalogue; safe to repeat. */
export const installStandardCatalogue = ({
  key,
}: InstallCatalogueVariables): Promise<InstallCatalogueResponse> => {
  return api.post(`standard-catalogues/${key}/install`, {}, { raw: true });
};

/** Mutation hook that installs a catalogue and refreshes sets and catalogues. */
export const useInstallStandardCatalogue = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InstallCatalogueResponse,
    ServerErrorResponse,
    InstallCatalogueVariables
  >({
    mutationFn: (variables) => {
      return installStandardCatalogue(variables);
    },
    onSuccess: () => {
      // The installed/upgraded set appears or changes in the sets list.
      queryClient.invalidateQueries({ queryKey: standardSetKeys.all });
      // Installing creates, restores and retires standards, so coverage rows
      // for the set change too.
      queryClient.invalidateQueries({
        queryKey: syllabusVersionKeys.coverageAll,
      });
      queryClient.invalidateQueries({ queryKey: standardCatalogueKeys.all });
    },
  });
};
