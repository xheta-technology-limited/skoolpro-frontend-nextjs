"use client";

import { useState, type FormEvent } from "react";
import { InfoCircle } from "iconsax-reactjs";
import { toast } from "sonner";

import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import FormModal from "@/components/ui/form-modal";
import {
  usePublishSyllabusVersion,
  type VersionBump,
} from "@/features/curricula/api/publish-syllabus-version";
import type { SyllabusVersionSummary } from "@/features/curricula/types/api/syllabus";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versionId: string;
  description?: string;
  /** Version currently live, used to predict the next label. */
  publishedVersion?: SyllabusVersionSummary | null;
  topicsCount: number;
  isArchived?: boolean;
  onPublished?: (version: SyllabusVersionSummary) => void;
}

/** "1.3" for a minor bump, "2.0" for a major one. */
function nextLabel(
  publishedVersion: SyllabusVersionSummary | null | undefined,
  bump: VersionBump
): string | null {
  if (
    !publishedVersion ||
    publishedVersion.major == null ||
    publishedVersion.minor == null
  ) {
    return null;
  }

  return bump === "major"
    ? `${publishedVersion.major + 1}.0`
    : `${publishedVersion.major}.${publishedVersion.minor + 1}`;
}

/** Publish a draft, choosing between a minor and a major version bump. */
export default function PublishDraftModal({
  open,
  onOpenChange,
  versionId,
  description,
  publishedVersion,
  topicsCount,
  isArchived = false,
  onPublished,
}: Props) {
  const [bump, setBump] = useState<VersionBump>("minor");
  const { mutate: publishVersion, isPending } = usePublishSyllabusVersion();

  const minorLabel = nextLabel(publishedVersion, "minor");
  const majorLabel = nextLabel(publishedVersion, "major");
  const chosenLabel = bump === "major" ? majorLabel : minorLabel;
  const canPublish = topicsCount > 0 && !isArchived;

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setBump("minor");
    onOpenChange(nextOpen);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPublish) return;

    publishVersion(
      { versionId, bump },
      {
        onSuccess: (version) => {
          toast.success(
            version.version_label
              ? `Published v${version.version_label}`
              : "Draft published"
          );
          handleOpenChange(false);
          onPublished?.(version);
        },
      }
    );
  }

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Publish syllabus draft"
      description={description}
    >
      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
        <label
          className={`flex cursor-pointer items-start gap-3 rounded-m border p-3 transition-colors ${
            bump === "minor"
              ? "border-primary bg-primary-bg"
              : "border-grays-borders bg-white"
          }`}
        >
          <input
            type="radio"
            name="bump"
            value="minor"
            checked={bump === "minor"}
            onChange={() => setBump("minor")}
            className="mt-1 size-4 shrink-0 accent-primary"
          />
          <span className="flex flex-col gap-0.5">
            <Text
              as="span"
              weight="accent"
              scale="caption"
              className="text-neutrals-900"
            >
              {minorLabel ? `v${minorLabel} — minor update` : "Minor update"}
            </Text>
            <Text
              as="span"
              scale="footnote"
              className="text-[0.875rem] text-neutrals-700"
            >
              Small additions and corrections.
            </Text>
          </span>
        </label>

        <label
          className={`flex cursor-pointer items-start gap-3 rounded-m border p-3 transition-colors ${
            bump === "major"
              ? "border-primary bg-primary-bg"
              : "border-grays-borders bg-white"
          }`}
        >
          <input
            type="radio"
            name="bump"
            value="major"
            checked={bump === "major"}
            onChange={() => setBump("major")}
            className="mt-1 size-4 shrink-0 accent-primary"
          />
          <span className="flex flex-col gap-0.5">
            <Text
              as="span"
              weight="accent"
              scale="caption"
              className="text-neutrals-900"
            >
              {majorLabel ? `v${majorLabel} — major revision` : "Major revision"}
            </Text>
            <Text
              as="span"
              scale="footnote"
              className="text-[0.875rem] text-neutrals-700"
            >
              A new edition of the syllabus.
            </Text>
          </span>
        </label>

        <div className="flex items-start gap-2.5 rounded-m border border-primary-100 bg-primary-bg px-4 py-3 text-[0.8125rem] text-neutrals-700">
          <InfoCircle
            variant="Bulk"
            size={18}
            className="mt-0.5 shrink-0 text-primary"
          />
          <span>
            {publishedVersion?.version_label
              ? `v${publishedVersion.version_label}`
              : "The current version"}{" "}
            becomes superseded. Schemes already pinned to it are unaffected.
            Requires the approve permission.
          </span>
        </div>

        {!canPublish && (
          <p className="text-[0.75rem] text-neutrals-600">
            {isArchived
              ? "This curriculum is archived and read-only. Unarchive it to publish."
              : "A draft needs at least one topic before it can be published."}
          </p>
        )}

        <div className="flex gap-4 pt-2">
          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            className="flex h-14 flex-1 items-center justify-center rounded-[28px] border border-primary bg-base-white px-8 py-4"
          >
            <span className="text-[16px] font-normal leading-[1.2] text-primary">
              Cancel
            </span>
          </button>
          <Button
            type="submit"
            loading={isPending}
            disabled={!canPublish}
            className="h-14 flex-1 rounded-[28px]"
          >
            {chosenLabel ? `Publish v${chosenLabel}` : "Publish draft"}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
