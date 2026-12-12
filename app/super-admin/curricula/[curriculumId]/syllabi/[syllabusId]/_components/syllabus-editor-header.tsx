"use client";

import { ArrowLeft, ArrowRight } from "iconsax-reactjs";

import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { useProgressRouter } from "@/features/page-loader";

interface Props {
  title: string;
  backHref: string;
  coverageHref?: string;
}

/** Back link, title and the coverage entry for the syllabus editor. */
export default function SyllabusEditorHeader({
  title,
  backHref,
  coverageHref,
}: Props) {
  const router = useProgressRouter();

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => router.replace(backHref)}
          aria-label="Back to the syllabus list"
          className="flex cursor-pointer items-center"
        >
          <ArrowLeft variant="Bulk" size={24} className="text-neutrals-900" />
        </button>

        <Text weight="accent" scale="feature" className="text-neutrals-900">
          {title}
        </Text>
      </div>

      {coverageHref && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          rightIcon={
            <ArrowRight variant="Bulk" size={16} className="text-primary" />
          }
          onClick={() => router.push(coverageHref)}
        >
          Coverage
        </Button>
      )}
    </div>
  );
}
