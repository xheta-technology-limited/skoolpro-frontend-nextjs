import type { ReactNode } from "react";
import { Add, DocumentUpload } from "iconsax-reactjs";

import { Button } from "@/components/ui/custom-button";

function SideCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-ml bg-white p-6">
      <h2 className="text-[16px] uppercase text-neutrals-700">{title}</h2>
      {children}
    </section>
  );
}

/**
 * The narrow column beside the panels. Both cards are read-only on a new plan:
 * resources can only be linked once the draft exists, and the notes explain the
 * review cycle rather than recording it.
 */
export default function SideCards() {
  return (
    <div className="flex flex-col gap-2">
      <SideCard title="Learning resources">
        <p className="text-[12px] text-neutrals-700">
          You can link worksheets, slides and videos once the draft is created.
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Add variant="Bulk" size={16} />}
            disabled
          >
            Link from library
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<DocumentUpload variant="Bulk" size={16} />}
            disabled
          >
            Upload new
          </Button>
        </div>
      </SideCard>

      <SideCard title="What happens next">
        <ul className="flex flex-col gap-3 text-[14px] text-neutrals-900">
          <li>
            <span className="font-semibold">Draft</span> - only you can see it
          </li>
          <li>
            <span className="font-semibold">Submit for review</span> - it goes to
            your HOD and locks while it&apos;s reviewed
          </li>
          <li>
            <span className="font-semibold">Published</span> - ready to teach;
            you can add a reflection afterwards
          </li>
        </ul>
      </SideCard>
    </div>
  );
}
