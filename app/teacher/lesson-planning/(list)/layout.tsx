"use client";

import { Suspense } from "react";
import { AddSquare } from "iconsax-reactjs";

import HeaderPlusCTA from "@/components/common/header-plus-cta/header-plus-cta";
import TabsNav from "@/components/common/tabs/tabs-nav";
import { Button } from "@/components/ui/custom-button";
import { useTeachingMethods } from "@/features/lesson-plans/api/get-teaching-methods";
import { useListLessonPlans } from "@/features/lesson-plans/api/list-lesson-plans";
import { useProgressRouter } from "@/features/page-loader";

/** Lesson planning list shell shared by the Mine and Shared routes. */
export default function LessonPlanningListLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useProgressRouter();
  const methodsQuery = useTeachingMethods();
  const aiEnabled = methodsQuery.data?.meta.ai_generation_enabled === true;

  // The counts sit on the tabs, so they ask for one row each to keep the
  // payload small.
  const mineCountQuery = useListLessonPlans({ mine: true, per_page: 1 });
  const sharedCountQuery = useListLessonPlans({ mine: false, per_page: 1 });

  const tabs = [
    {
      label: "Mine",
      href: "/teacher/lesson-planning/mine",
      count: mineCountQuery.data?.meta.total,
    },
    {
      label: "Shared",
      href: "/teacher/lesson-planning/shared",
      count: sharedCountQuery.data?.meta.total,
    },
  ];

  return (
    <>
      <HeaderPlusCTA header="Lesson plans" actionsClassName="gap-6">
        {aiEnabled && (
          <Button
            type="button"
            variant="secondary"
            leftIcon={<AddSquare variant="Bulk" size={20} />}
            onClick={() => router.push("/teacher/lesson-planning/new/ai")}
          >
            Draft with AI
          </Button>
        )}
        <Button
          type="button"
          leftIcon={<AddSquare variant="Bulk" size={20} />}
          onClick={() => router.push("/teacher/lesson-planning/new")}
        >
          Create Lesson Plan
        </Button>
      </HeaderPlusCTA>

      <div className="mt-6 flex w-full flex-col gap-8 rounded-2xl bg-white p-6">
        <Suspense fallback={null}>
          <TabsNav tabs={tabs} />
        </Suspense>
        {children}
      </div>
    </>
  );
}
