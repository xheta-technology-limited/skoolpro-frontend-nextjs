import { useMutation } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { ServerErrorResponse } from "@/types/api";

/** The staff-facing PDF for one lesson plan. */
export const fetchLessonPlanPdf = (planId: string): Promise<Blob> => {
  return api.get<Blob>(`lesson-plans/${planId}/pdf`, {
    responseType: "blob",
  });
};

const safeFilename = (title: string, planId: string) => {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `lesson-plan-${slug || planId}.pdf`;
};

type ExportLessonPlanVariables = {
  planId: string;
  title: string;
};

/** Fetch the PDF and hand it to the browser as a download. */
export const downloadLessonPlanPdf = async ({
  planId,
  title,
}: ExportLessonPlanVariables): Promise<void> => {
  const blob = await fetchLessonPlanPdf(planId);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = safeFilename(title, planId);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

/** Mutation hook for exporting a plan's PDF. */
export const useExportLessonPlanPdf = () => {
  return useMutation<void, ServerErrorResponse, ExportLessonPlanVariables>({
    mutationFn: (variables) => downloadLessonPlanPdf(variables),
  });
};
