import { ReactNode, Suspense } from "react";

import CurriculumDetailShell from "./_components/curriculum-detail-shell";

/**
 * The param is awaited inside the Suspense boundary (not in the layout body),
 * otherwise reading `params` blocks the prerendered shell.
 */
export default function Layout({
  params,
  children,
}: {
  params: Promise<{ curriculumId: string }>;
  children: ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <CurriculumDetailLayoutWrapper params={params}>
        {children}
      </CurriculumDetailLayoutWrapper>
    </Suspense>
  );
}

async function CurriculumDetailLayoutWrapper({
  params,
  children,
}: {
  params: Promise<{ curriculumId: string }>;
  children: ReactNode;
}) {
  const { curriculumId } = await params;

  return (
    <CurriculumDetailShell curriculumId={curriculumId}>
      {children}
    </CurriculumDetailShell>
  );
}
