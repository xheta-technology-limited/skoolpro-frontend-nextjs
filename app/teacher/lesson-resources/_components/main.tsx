import ResourceCard from "./resource";
import { UseQueryResult } from "@tanstack/react-query";
import { ServerErrorResponse } from "@/types/api";
import { LearningResourcesResponse } from "@/features/learning-resources/api/list-resources";
import ResourceInfo from "./resource-info";
import { useState } from "react";

interface Props {
  data: UseQueryResult<LearningResourcesResponse, ServerErrorResponse>;
}
export default function Main({ data }: Props) {
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const selected = data.data?.data?.find(
    (resource) => resource.id === selectedId
  );

  return (
    <div className="flex gap-4 w-full">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] auto-rows-27 sm:grid-cols-[repeat(auto-fit,minmax(350px,1fr))] lg:grid-cols-[repeat(auto-fit,minmax(350px,450px))] gap-3 flex-1">
        {data.data?.data?.map((r) => (
          <ResourceCard
            onClick={() => setSelectedId(r.id)}
            key={r.id}
            resource={r}
            active={selectedId === r.id}
          />
        ))}
      </div>

      {selected && (
        <ResourceInfo
          resource={selected}
          onOpenChange={() => setSelectedId(undefined)}
        />
      )}
    </div>
  );
}
