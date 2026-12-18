"use client";
import { MiniSelector, Pagination } from "@/components/common";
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
import { useListSubjects } from "@/features/academic-year/api/list-subjects";
import { useListAssignmentsBySubject } from "@/features/academic-year/api/list-assignments-by-subject";
import { useListSubjectAssignmentTopics } from "@/features/academic-year/api/list-subject-assignment-topics";
import { createSelectOptions } from "@/lib/helpers";
import { LearningResource } from "@/features/learning-resources/types/api/learning-resource";
import { useListClassSections } from "@/features/academic-year/api/list-class-sections";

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

const PAGE_SIZE = 10;

const invert = (value: 0 | 1): 0 | 1 => (value === 1 ? 0 : 1);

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

  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [assignmentId, setAssignmentId] = useState<string | null>(null);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [armId, setArmId] = useState<string | null>(null);
  const [kind, setKind] = useState<LearningResource["kind"] | "all">("all");
  const [mine, setMine] = useState<1 | 0>(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: subjectsData, isPending: isSubjectsPending } = useListSubjects(
    undefined,
    { refetchOnWindowFocus: false }
  );
  const { data: assignmentsData, isPending: isAssignmentsPending } =
    useListAssignmentsBySubject(subjectId ?? "", {
      enabled: Boolean(subjectId),
      refetchOnWindowFocus: false,
    });
  const { data: topicsData, isPending: isTopicsPending } =
    useListSubjectAssignmentTopics(assignmentId ?? "", {
      enabled: Boolean(assignmentId),
      refetchOnWindowFocus: false,
    });
  const { data: armsData, isPending: isArmsPending } = useListClassSections({
    enabled: Boolean(subjectId),
    refetchOnWindowFocus: false,
  });

  const subjectOptions = useMemo(
    () => [
      { value: "none", label: "Select subject" },
      ...(createSelectOptions(subjectsData, "id", "name") ?? []),
    ],
    [subjectsData]
  );
  const assignmentOptions = useMemo(() => {
    const subjectName =
      subjectsData?.find((subject) => subject.id === subjectId)?.name ?? "";
    return [
      { value: "none", label: "Select assignment" },
      ...(assignmentsData ?? []).map((assignment) => ({
        value: assignment.id,
        label: `${assignment.level.name} • ${subjectName}`,
      })),
    ];
  }, [assignmentsData, subjectId, subjectsData]);
  const armOptions = useMemo(
    () => [
      { value: "all", label: "All arms" },
      ...(createSelectOptions(armsData, "id", "name") ?? []),
    ],
    [armsData]
  );
  const topicOptions = useMemo(
    () => [
      { value: "all", label: "All topics" },
      ...(topicsData?.topics ?? []).map((topic) => ({
        value: topic.id,
        label: topic.title,
      })),
    ],
    [topicsData]
  );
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

  const handleSubjectChange = (value: unknown) => {
    setSubjectId(typeof value === "string" && value !== "none" ? value : null);
    setAssignmentId(null);
    setTopicId(null);
    setArmId(null);
    setCurrentPage(1);
  };

  const handleAssignmentChange = (value: unknown) => {
    setAssignmentId(
      typeof value === "string" && value !== "none" ? value : null
    );
    setTopicId(null);
    setCurrentPage(1);
  };

  const handleTopicChange = (value: unknown) => {
    setTopicId(typeof value === "string" && value !== "all" ? value : null);
    setCurrentPage(1);
  };

  const handleArmChange = (value: unknown) => {
    setArmId(typeof value === "string" && value !== "all" ? value : null);
    setCurrentPage(1);
  };

  const handleKindChange = (value: unknown) => {
    setKind(
      typeof value === "string" && value !== "all"
        ? (value as LearningResource["kind"])
        : "all"
    );
    setCurrentPage(1);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }
    searchDebounceRef.current = setTimeout(() => {
      const trimmed = value.trim();
      setQuery(trimmed.length >= 3 ? trimmed : undefined);
      setCurrentPage(1);
    }, 300);
  };

  const serverData = useListResources({
    q: query,
    mine,
    subject_level_assignment_id: assignmentId ?? undefined,
    curriculum_topic_id: topicId ?? undefined,
    class_section_id: armId ?? undefined,
    kind: kind === "all" ? undefined : kind,
    page: currentPage,
    per_page: PAGE_SIZE,
  });

  const isEmpty = serverData?.data?.data && serverData.data.data.length === 0;

  return (
    <div className="flex min-h-full flex-col">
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

      <div className="flex items-center mb-6 justify-between gap-6 bg-white flex-wrap">
        <SearchInput
          className="flex-1 min-w-full sm:min-w-75 max-w-117.5"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search name"
        />
        <div className="flex items-center gap-2 md:gap-6 w-fit flex-wrap">
          <MiniSelector
            items={subjectOptions}
            value={subjectId ?? "none"}
            disabled={isSubjectsPending}
            onValueChange={handleSubjectChange}
          />
          <MiniSelector
            items={assignmentOptions}
            value={assignmentId ?? "none"}
            disabled={!subjectId || isAssignmentsPending}
            onValueChange={handleAssignmentChange}
          />
          <MiniSelector
            items={armOptions}
            value={armId ?? "all"}
            disabled={!subjectId || isArmsPending}
            onValueChange={handleArmChange}
          />
          <MiniSelector
            items={topicOptions}
            value={topicId ?? "all"}
            disabled={!assignmentId || isTopicsPending}
            onValueChange={handleTopicChange}
          />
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
            checked={mine === 1}
            onCheckedChange={() => {
              setMine(invert(mine));
              setCurrentPage(1);
            }}
          />
          <Text className="text-neutrals-700" scale={"caption"}>
            {`Showing ${serverData.data?.data?.length} resources`}
          </Text>
        </div>
      )}

      <div className="w-full flex-1">
        {serverData.isLoading ? (
          <div className="w-full flex items-center justify-center py-7">
            <Spinner size={70} />
          </div>
        ) : isEmpty ? (
          <div className="w-fit mx-auto">
            {" "}
            <NoData
              variant="search"
              title="No Resources"
              subTitle={"Click the button above to add a new resource"}
              className="w-97.5 h-143.75"
            />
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

      {!serverData.error && (serverData.data?.meta?.total ?? 0) > 0 && (
        <div className="mt-auto pt-4 overflow-hidden rounded-xl">
          <Pagination
            currentPage={serverData.data?.meta?.current_page ?? currentPage}
            totalItems={serverData.data?.meta?.total ?? 0}
            pageSize={serverData.data?.meta?.per_page ?? PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
