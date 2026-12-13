"use client";

import { ReactNode, Suspense } from "react";

import TabsNav from "@/components/common/tabs/tabs-nav";
import { useGetCurriculum } from "@/features/curricula/api/get-curriculum";

import CurriculumArchivedBanner from "./curriculum-archived-banner";
import CurriculumDetailHeader from "./curriculum-detail-header";

/** Shared frame for a single curriculum: title row, tabs and card. */
export default function CurriculumDetailShell({
  curriculumId,
  children,
}: {
  curriculumId: string;
  children: ReactNode;
}) {
  const { data, isPending } = useGetCurriculum(curriculumId);

  const baseHref = `/super-admin/curricula/${curriculumId}`;

  const tabs = [
    {
      label: "Syllabus",
      href: `${baseHref}?tab=syllabus`,
      count: data?.syllabi_count,
    },
    { label: "Scope", href: `${baseHref}?tab=scope`, count: data?.scopes.length },
    { label: "Level picker preview", href: `${baseHref}?tab=level-picker` },
  ];

  return (
    <>
      {data?.is_archived && (
        <>
          <CurriculumArchivedBanner curriculum={data} />
          <div className="h-6" />
        </>
      )}

      <CurriculumDetailHeader curriculum={data} isLoading={isPending} />

      <div className="h-6" />

      <div className="flex w-full flex-col rounded-ml bg-white p-6">
        <Suspense fallback={null}>
          <TabsNav tabs={tabs} hasQueryParams />
        </Suspense>

        <div className="h-8" />

        <Suspense fallback={null}>{children}</Suspense>
      </div>
    </>
  );
}
