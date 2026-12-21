import { Suspense } from "react";

import SyllabusEditor from "./_components/syllabus-editor";

/**
 * The param is awaited inside the Suspense boundary, otherwise reading it
 * blocks the prerendered shell.
 */
export default function EditSyllabusPage({
  params,
}: {
  params: Promise<{ curriculumId: string; syllabusId: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <SyllabusEditorRoute params={params} />
    </Suspense>
  );
}

async function SyllabusEditorRoute({
  params,
}: {
  params: Promise<{ curriculumId: string; syllabusId: string }>;
}) {
  const { curriculumId, syllabusId } = await params;

  return <SyllabusEditor curriculumId={curriculumId} syllabusId={syllabusId} />;
}
