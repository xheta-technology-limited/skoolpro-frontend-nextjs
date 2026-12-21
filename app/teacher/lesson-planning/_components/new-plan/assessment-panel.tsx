"use client";

import { TextArea } from "@/components/ui/form";

import PlanPanel from "./panel";

/** Panel 5: how the lesson is checked, and what goes home. */
export default function AssessmentPanel({
  readOnly = false,
}: {
  readOnly?: boolean;
}) {
  return (
    <PlanPanel number={5} title="Assessment & homework">
      <TextArea
        name="assessment"
        label="Assessment"
        maxLength={10000}
        className="h-36"
        disabled={readOnly}
      />
      <TextArea
        name="homework"
        label="Homework"
        maxLength={10000}
        disabled={readOnly}
      />
    </PlanPanel>
  );
}
