"use client";
import { MiniSelector } from "@/components/common";
import HeaderPlusCTA from "@/components/common/header-plus-cta/header-plus-cta";
import { Button } from "@/components/ui/custom-button";
import { SearchInput } from "@/components/ui/form/input";
import { usePathname, useSearchParams } from "next/navigation";
import { AddSquare } from "iconsax-reactjs";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Text } from "@/components/ui";
import { useProgressRouter } from "@/features/page-loader";
import AddResourceModal from "./_components/modals/add-resource";
import ToggleSwitch from "@/components/common/toggle-switch/toggle-switch";
import { useListResources } from "@/features/learning-resources/api/list-resources";
import { Spinner } from "@/components/animations";
import Main from "./_components/main";
import { NoData } from "@/components/icons";
import { useListLevels } from "@/features/academic-year/api/list-levels";
import { useListArms } from "@/features/academic-year/api/list-arms";
import { createSelectOptions } from "@/lib/helpers";
import { LearningResource } from "@/features/learning-resources/types/api/learning-resource";

const KIND_OPTIONS: {
  value: LearningResource["kind"];
  label: string;
}[] = [
  { value: "pdf", label: "PDF" },
  { value: "link", label: "Link" },
  { value: "document", label: "Document" },
  { value: "image", label: "Image" },
  { value: "audio", label: "Audio" },
  { value: "video", label: "Video" },
  { value: "presentation", label: "Presentation" },
];

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LessonResources />
    </Suspense>
  );
}

function LessonResources() {
  const router = useProgressRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isAddResourceOpen = searchParams.get("modal") === "add-resource";

  const openAddResource = () => {
    router.push(`${pathname}?modal=add-resource`);
  };

  const closeAddResource = () => {
    router.replace(pathname);
  };

  const [levelId, setLevelId] = useState<string | null>(null);
  const [armId, setArmId] = useState<string | null>(null);
  const [kind, setKind] = useState<LearningResource["kind"] | "all">("all");
  const [mine, setMine] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState<string | undefined>(undefined);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: levelsData, isPending: isLevelsPending } = useListLevels({
    refetchOnWindowFocus: false,
  });
  const { data: armsData, isPending: isArmsPending } = useListArms(
    levelId ?? "",
    { enabled: Boolean(levelId), refetchOnWindowFocus: false }
  );

  const levelOptions = useMemo(
    () => [
      { value: "none", label: "Select level" },
      ...(createSelectOptions(levelsData, "id", "name") ?? []),
    ],
    [levelsData]
  );
  const armOptions = useMemo(
    () => [
      { value: "all", label: "All arms" },
      ...(createSelectOptions(armsData, "id", "name") ?? []),
    ],
    [armsData]
  );
  const topicOptions = [{ value: "all", label: "All topics" }];
  const kindOptions = useMemo(
    () => [{ value: "all", label: "All kinds" }, ...KIND_OPTIONS],
    []
  );

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const handleLevelChange = (value: unknown) => {
    setLevelId(typeof value === "string" && value !== "none" ? value : null);
    setArmId(null);
  };

  const handleArmChange = (value: unknown) => {
    setArmId(typeof value === "string" && value !== "all" ? value : null);
  };

  const handleKindChange = (value: unknown) => {
    setKind(
      typeof value === "string" && value !== "all"
        ? (value as LearningResource["kind"])
        : "all"
    );
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }
    searchDebounceRef.current = setTimeout(() => {
      const trimmed = value.trim();
      setQuery(trimmed.length >= 3 ? trimmed : undefined);
    }, 300);
  };

  const serverData = useListResources({
    q: query,
    // mine,
    class_section_id: armId ?? undefined,
    kind: kind === "all" ? undefined : kind,
  });

  return (
    <div>
      <AddResourceModal
        open={isAddResourceOpen}
        onOpenChange={(open) => {
          if (!open) closeAddResource();
        }}
      />
      <HeaderPlusCTA className="mb-6" header="Learning resource" variant="md">
        <Button
          onClick={openAddResource}
          leftIcon={
            <AddSquare variant="Bulk" size={20} className="text-base-white" />
          }
        >
          Add Resource
        </Button>
      </HeaderPlusCTA>

      <div className="flex items-center mb-6 justify-between gap-6 bg-white">
        <SearchInput
          className="flex-1 max-w-117.5 hidden md:block"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search name"
        />
        <div className="flex items-center gap-2 md:gap-6">
          <MiniSelector
            items={levelOptions}
            value={levelId ?? "none"}
            disabled={isLevelsPending}
            onValueChange={handleLevelChange}
          />
          <MiniSelector
            items={armOptions}
            value={armId ?? "all"}
            disabled={!levelId || isArmsPending}
            onValueChange={handleArmChange}
          />
          <MiniSelector items={topicOptions} defaultValue={"all"} />
          <MiniSelector
            items={kindOptions}
            value={kind}
            onValueChange={handleKindChange}
          />
        </div>
      </div>

      {(serverData.data?.data?.length ?? 0) > 0 && (
        <div className="flex items-center justify-between mb-6">
          <ToggleSwitch
            label="Mine only"
            checked={mine}
            onCheckedChange={setMine}
          />
          <Text className="text-neutrals-700" scale={"caption"}>
            {`Showing ${serverData.data?.data?.length} resources`}
          </Text>
        </div>
      )}

      <div className="w-full">
        {serverData.isLoading ? (
          <div className="w-full flex items-center justify-center py-7">
            <Spinner size={70} />
          </div>
        ) : serverData.error ? (
          <div className="w-fit mx-auto">
            {" "}
            <NoData
              variant="signal"
              title="Something went Wrong"
              subTitle={serverData.error.message || ""}
              className="w-97.5 h-143.75"
            />
            <Button
              className="mt-3 w-full"
              loading={serverData.isFetching}
              onClick={() => serverData.refetch()}
              size="lg"
            >
              Retry
            </Button>
          </div>
        ) : (
          <Main data={serverData} />
        )}
      </div>
    </div>
  );
}
