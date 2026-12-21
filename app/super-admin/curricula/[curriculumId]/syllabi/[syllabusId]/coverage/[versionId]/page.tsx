import { Suspense } from "react";

import CoverageView from "./_components/coverage-view";

/**
 * The param is awaited inside the Suspense boundary, otherwise reading it
 * blocks the prerendered shell.
 */
export default function CoveragePage({
  params,
}: {
  params: Promise<{
    curriculumId: string;
    syllabusId: string;
    versionId: string;
  }>;
}) {
  return (
    <Suspense fallback={null}>
      <CoverageRoute params={params} />
    </Suspense>
  );
}

async function CoverageRoute({
  params,
}: {
  params: Promise<{
    curriculumId: string;
    syllabusId: string;
    versionId: string;
  }>;
}) {
  const { curriculumId, syllabusId, versionId } = await params;

  return (
    <CoverageView
      curriculumId={curriculumId}
      syllabusId={syllabusId}
      versionId={versionId}
    />
  );
}
