"use client";

import type { ReactNode } from "react";

import BackButton from "@/components/common/back-button/back-button";
import { Text } from "@/components/ui";
import type { LessonPlanStatus } from "@/features/lesson-plans/types/api/lesson-plan";

import LessonPlanStepper from "./new-plan/stepper";

type PlanPageHeaderProps = {
  heading: string;
  description: string;
  /** Omit while a plan's status is still unknown. */
  status?: LessonPlanStatus;
  actions?: ReactNode;
};

/** Shared title, back link, status stepper and action row for plan screens. */
export default function PlanPageHeader({
  heading,
  description,
  status,
  actions,
}: PlanPageHeaderProps) {
  return (
    <>
      <BackButton label="My Lesson Plan" url="/teacher/lesson-planning" />

      <div className="flex flex-col gap-1">
        <Text
          as="h1"
          scale="feature"
          weight="accent"
          className="text-neutrals-900"
        >
          {heading}
        </Text>
        <Text scale="content" className="text-neutrals-700">
          {description}
        </Text>
      </div>

      {status && <LessonPlanStepper status={status} />}

      {actions}
    </>
  );
}
