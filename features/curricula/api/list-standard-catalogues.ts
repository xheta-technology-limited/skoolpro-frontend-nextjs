import { api } from "@/lib/api";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { StandardCatalogue } from "../types/api/standard-catalogue";
import { standardCatalogueKeys } from "./query-keys";

/** Fetch the catalogues shipped with the server, installed or not. */
export const listStandardCatalogues = (): Promise<StandardCatalogue[]> =>
  api.get("standard-catalogues");

/** Query hook for the shipped standard catalogues. */
export const useListStandardCatalogues = (
  options?: Partial<
    UseQueryOptions<StandardCatalogue[], ServerErrorResponse>
  >
) => {
  return useQuery<StandardCatalogue[], ServerErrorResponse>({
    queryFn: listStandardCatalogues,
    queryKey: standardCatalogueKeys.all,
    ...options,
  });
};
