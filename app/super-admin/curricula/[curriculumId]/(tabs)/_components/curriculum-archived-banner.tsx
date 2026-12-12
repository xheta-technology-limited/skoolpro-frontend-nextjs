import { InfoCircle } from "iconsax-reactjs";

import { Text } from "@/components/ui";
import { Curriculum } from "@/features/curricula/types/api/curriculum";

interface Props {
  curriculum: Curriculum;
}

/** Amber banner shown on an archived curriculum's detail page. */
export default function CurriculumArchivedBanner({ curriculum }: Props) {
  // Primary flags are cleared on archive, so fall back to the first scope.
  const stage = curriculum.scopes[0]?.education_stage.name ?? "this stage";

  return (
    <div className="flex w-full items-start gap-3 rounded-ml border border-secondary-300 bg-secondary-100 p-4">
      <InfoCircle
        variant="Bulk"
        size={20}
        className="mt-0.5 shrink-0 text-secondary-1000"
      />

      <Text scale="footnote" className="text-[0.875rem] text-neutrals-700">
        <span className="font-semibold text-neutrals-900">Archived.</span> This
        curriculum is read-only and hidden from lists and pickers. Its primary
        flags were cleared, so new schemes for {stage} have no default
        curriculum until another one is made primary.
      </Text>
    </div>
  );
}
