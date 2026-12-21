"use client";

import { usePathname } from "next/navigation";

import { Text } from "@/components/ui";
import CreateCurriculumButton from "./create-curriculum-button";
import NewStandardSetButton from "./new-standard-set-button";

/** Section title plus the actions belonging to the active tab. */
export default function CurriculaHeader() {
  const pathname = usePathname();
  const isStandard = pathname.startsWith("/super-admin/curricula/standard");

  return (
    <div className="flex w-full flex-col gap-4 sm:h-12 sm:flex-row sm:items-center sm:justify-between">
      <Text weight="accent" scale="feature" className="text-neutrals-900">
        Curricula &amp; Standard
      </Text>

      <div className="flex items-center gap-4">
        {isStandard ? <NewStandardSetButton /> : <CreateCurriculumButton />}
      </div>
    </div>
  );
}
