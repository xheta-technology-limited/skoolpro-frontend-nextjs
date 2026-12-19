"use client";

import { useState, type ReactNode } from "react";
import { Add, DocumentUpload } from "iconsax-reactjs";

import { Button, ButtonLink } from "@/components/ui/custom-button";
import AddResourceModal from "@/app/teacher/lesson-resources/_components/modals/add-resource";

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
 * The narrow column beside the panels. Resources live in the Lesson Resources
 * library: Link from library opens that page, and Upload new opens its add
 * resource modal. The notes explain the review cycle.
 */
export default function SideCards() {
  const [uploadOpen, setUploadOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col gap-2">
        <SideCard title="Learning resources">
          <p className="text-[12px] text-neutrals-700">
            You can link worksheets, slides and videos once the draft is created.
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <ButtonLink
              href="/teacher/lesson-resources"
              variant="secondary"
              size="sm"
              leftIcon={<Add variant="Bulk" size={16} />}
            >
              Link from library
            </ButtonLink>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<DocumentUpload variant="Bulk" size={16} />}
              onClick={() => setUploadOpen(true)}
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
              <span className="font-semibold">Submit for review</span> - it goes
              to your HOD and locks while it&apos;s reviewed
            </li>
            <li>
              <span className="font-semibold">Published</span> - ready to teach;
              you can add a reflection afterwards
            </li>
          </ul>
        </SideCard>
      </div>

      <AddResourceModal open={uploadOpen} onOpenChange={setUploadOpen} />
    </>
  );
}
