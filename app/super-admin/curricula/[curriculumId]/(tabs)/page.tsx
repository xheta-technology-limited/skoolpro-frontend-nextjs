"use client";

import { useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import { Spinner } from "@/components/animations";
import { Button } from "@/components/ui/custom-button";
import { useGetCurriculum } from "@/features/curricula/api/get-curriculum";

import LevelPickerTab from "./_components/level-picker-tab";
import ScopeTab from "./_components/scope-tab";
import SyllabiTab from "./_components/syllabi-tab";

const DEFAULT_TAB = "syllabus";

/** Curriculum detail: renders the tab selected by `?tab`. */
export default function CurriculumDetailPage() {
  const { curriculumId } = useParams<{ curriculumId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const tabParam = searchParams.get("tab");
  const tab = tabParam ?? DEFAULT_TAB;

  // Give TabsNav an explicit tab so it can mark one active.
  useEffect(() => {
    if (!tabParam) {
      router.replace(`?tab=${DEFAULT_TAB}`, { scroll: false });
    }
  }, [tabParam, router]);

  const {
    data: curriculum,
    isPending,
    isError,
    isRefetching,
    refetch,
  } = useGetCurriculum(curriculumId);

  if (isError) {
    return (
      <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-ml bg-primary-bg px-4 text-center text-[0.875rem] text-neutrals-700">
        <span>Couldn&apos;t load this curriculum.</span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={isRefetching}
          onClick={() => refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (isPending || !curriculum) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner size={48} />
      </div>
    );
  }

  if (tab === "scope") {
    return <ScopeTab curriculum={curriculum} />;
  }

  if (tab === "level-picker") {
    return <LevelPickerTab curriculum={curriculum} />;
  }

  return <SyllabiTab curriculumId={curriculumId} readOnly={curriculum.is_archived} />;
}
