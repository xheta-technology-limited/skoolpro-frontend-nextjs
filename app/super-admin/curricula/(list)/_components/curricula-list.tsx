"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight2 } from "iconsax-reactjs";

import { Spinner } from "@/components/animations";
import { MiniSelector, Pagination } from "@/components/common";
import {
  RecordTableEmpty,
  RecordTableFrame,
  RecordTableHeader,
  RecordTableRow,
} from "@/components/common/record-table-section/record-table-frame";
import { Button } from "@/components/ui/custom-button";
import { SearchInput } from "@/components/ui/form/input";
import { useListCurricula } from "@/features/curricula/api/list-curricula";
import { CURRICULUM_FRAMEWORK_OPTIONS } from "@/features/curricula/constants";
import { Curriculum } from "@/features/curricula/types/api/curriculum";
import { useProgressRouter } from "@/features/page-loader";

const ALL_FRAMEWORKS = "all";

const COLUMNS = [
  "Curriculum",
  "Framework",
  "Exam bodies",
  "Stages covered",
  "Syllabus",
  "Action",
];

const ALL_FRAMEWORK_OPTION = { value: ALL_FRAMEWORKS, label: "All framework" };

/** Six columns: the last one is a fixed track for the Open action. */
const GRID_TEMPLATE =
  "minmax(0,1.5fr) minmax(0,0.8fr) minmax(0,0.9fr) minmax(0,0.9fr) minmax(0,0.5fr) 100px";

/** Stage/level names the curriculum covers, deduplicated. */
function stagesCovered(curriculum: Curriculum): string {
  const names = curriculum.scopes.map(
    (scope) => scope.education_level?.name ?? scope.education_stage.name
  );

  return Array.from(new Set(names)).join(", ") || "-";
}

/** Curricula tab: search, framework filter and the curricula table. */
export default function CurriculaList() {
  const router = useProgressRouter();
  const [search, setSearch] = useState("");
  const [searchKey, setSearchKey] = useState("");
  const [framework, setFramework] = useState<string>(ALL_FRAMEWORKS);
  const [showArchived, setShowArchived] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const listParams = {
    search: searchKey || undefined,
    framework: framework === ALL_FRAMEWORKS ? undefined : framework,
    include_archived: showArchived || undefined,
  };

  const {
    data: pageData,
    isPending: isPagePending,
    isRefetching: isPageRefetching,
    error: pageError,
    refetch: refetchPage,
  } = useListCurricula({ ...listParams, page: currentPage });

  // A filter change can leave currentPage past the end. Derive the valid page
  // from the last response and fetch that page instead of showing an empty
  // table.
  const lastPage = Math.max(pageData?.meta.last_page ?? currentPage, 1);
  const page = Math.min(currentPage, lastPage);
  const isPageOutOfRange = page !== currentPage;

  const {
    data: clampedData,
    isPending: isClampedPending,
    isRefetching: isClampedRefetching,
    error: clampedError,
    refetch: refetchClamped,
  } = useListCurricula(
    { ...listParams, page },
    { enabled: isPageOutOfRange }
  );

  const data = isPageOutOfRange ? clampedData : pageData;
  const isPending = isPageOutOfRange ? isClampedPending : isPagePending;
  const isRefetching = isPageOutOfRange ? isClampedRefetching : isPageRefetching;
  const error = isPageOutOfRange ? clampedError : pageError;
  const refetch = isPageOutOfRange ? refetchClamped : refetchPage;

  const curricula = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  const frameworkOptions = useMemo(
    () => [ALL_FRAMEWORK_OPTION, ...CURRICULUM_FRAMEWORK_OPTIONS],
    []
  );

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  function handleSearch(value: string) {
    setSearch(value);

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      setSearchKey(value.trim());
      setCurrentPage(1);
    }, 300);
  }

  function handleFrameworkChange(value: unknown) {
    setFramework(typeof value === "string" ? value : ALL_FRAMEWORKS);
    setCurrentPage(1);
  }

  function handleShowArchived(checked: boolean) {
    setShowArchived(checked);
    setCurrentPage(1);
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <SearchInput
          className="w-full md:max-w-117.5"
          value={search}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Search name, code…"
          aria-label="Search curricula by name or code"
        />

        <div className="flex items-center justify-between gap-4 md:justify-end md:gap-6">
          <MiniSelector
            items={frameworkOptions}
            defaultValue={ALL_FRAMEWORKS}
            onValueChange={handleFrameworkChange}
          />

          <label className="flex cursor-pointer items-center gap-2 text-[0.8125rem] text-neutrals-700">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(event) => handleShowArchived(event.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Show archived
          </label>
        </div>
      </div>

      <RecordTableFrame className="mt-6">
        <RecordTableHeader columns={COLUMNS} gridTemplate={GRID_TEMPLATE} />

        {error ? (
          <RecordTableEmpty className="flex-col justify-center gap-3 py-10 text-center">
            <span className="text-[0.875rem] text-neutrals-700">
              Couldn&apos;t load curricula.
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={isRefetching}
              onClick={() => refetch()}
            >
              Retry
            </Button>
          </RecordTableEmpty>
        ) : isPending ? (
          <RecordTableEmpty className="justify-center py-10">
            <Spinner size={48} />
          </RecordTableEmpty>
        ) : curricula.length === 0 ? (
          <RecordTableEmpty className="justify-center py-10 text-center">
            <span className="text-[0.875rem] text-neutrals-700">
              {searchKey || framework !== ALL_FRAMEWORKS
                ? "No curricula match your search or filters."
                : "No curricula yet."}
            </span>
          </RecordTableEmpty>
        ) : (
          curricula.map((curriculum, index) => (
            <RecordTableRow
              key={curriculum.id}
              gridTemplate={GRID_TEMPLATE}
              isLast={index === curricula.length - 1}
            >
              <div className="min-w-0 truncate pr-2 text-[13px] font-medium text-neutrals-900">
                {curriculum.name}
              </div>
              <div className="min-w-0 truncate pr-2 text-[13px] text-neutrals-900">
                {curriculum.framework_label}
              </div>
              <div className="min-w-0 truncate pr-2 text-[13px] text-neutrals-900">
                {curriculum.exam_body_labels.join(", ") || "-"}
              </div>
              <div className="min-w-0 truncate pr-2 text-[13px] text-neutrals-900">
                {stagesCovered(curriculum)}
              </div>
              <div className="min-w-0 truncate pr-2 text-[13px] text-neutrals-900">
                {curriculum.syllabi_count}
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/super-admin/curricula/${curriculum.id}`)
                  }
                  className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-neutrals-200 px-2 py-1 text-[0.75rem] text-neutrals-800"
                >
                  Open
                  <ArrowRight2 variant="Bulk" size={12} />
                </button>
              </div>
            </RecordTableRow>
          ))
        )}
      </RecordTableFrame>

      {!error && meta && meta.total > 0 && (
        <div className="mt-4 overflow-hidden rounded-xl">
          <Pagination
            currentPage={page}
            totalItems={meta.total}
            pageSize={meta.per_page}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </>
  );
}
