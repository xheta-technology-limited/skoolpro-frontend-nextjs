"use client";

import { useState } from "react";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { DeleteModal } from "@/components/common";
import { cn } from "@/lib/utils";
import type { LearningResource } from "@/features/learning-resources/types/api/learning-resource";
import { DocumentText } from "iconsax-reactjs";
import { formatSize, getKindStyle, getStatusStyle } from "./resource-styles";
import FormModal from "@/components/ui/form-modal";
import useIsBelowBreakpoint from "@/hooks/use-is-below-breakpoint";
import { IconExternalLink } from "@tabler/icons-react";
import { toast } from "sonner";
import { titleCase } from "@/lib/helpers";
import { useArchiveResource } from "@/features/learning-resources/api/archive-resource";
import { usePublishResource } from "@/features/learning-resources/api/publish-resource";
import { useDeleteResource } from "@/features/learning-resources/api/delete-resource";
import AddResourceModal from "./modals/add-resource";

interface InfoFieldProps {
  label: string;
  value: string;
  className?: string;
}

const InfoField = ({ label, value, className }: InfoFieldProps) => (
  <div className={cn("flex min-w-0 flex-col gap-1", className)}>
    <Text as="span" scale="captionMobile" className="text-neutrals-500">
      {label}
    </Text>
    <Text
      as="span"
      scale="contentMobile"
      className="truncate text-neutrals-900"
    >
      {value}
    </Text>
  </div>
);

const formatUploadedDate = (value?: string | null): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

const getHostname = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

interface ResourceInfoProps {
  resource: LearningResource;
  onOpenChange: () => void;
  usedInPlans?: number;
  className?: string;
}

export default function ResourceInfo({ ...props }: ResourceInfoProps) {
  const isBelowLg = useIsBelowBreakpoint(1150);

  return (
    <>
      {isBelowLg && (
        <FormModal open title={""} onOpenChange={() => props.onOpenChange()}>
          <Layout {...props} />
        </FormModal>
      )}

      <div className="hidden lg:block flex-1 max-w-fit">
        <Layout
          className="max-w-112.5 lg:w-112.5 justify-self-end"
          {...props}
        />
      </div>
    </>
  );
}

function Layout({ resource, usedInPlans, className }: ResourceInfoProps) {
  const kindStyle = getKindStyle(resource.kind);
  const statusStyle = getStatusStyle(resource.status);
  const KindIcon = kindStyle.icon;

  const kindLabel =
    kindStyle.label ||
    resource.kind_label ||
    (resource.kind ? resource.kind.toUpperCase() : "FILE");

  const fileName =
    resource.original_filename ??
    (resource.url ? getHostname(resource.url) : null);

  const fileValue =
    [
      fileName,
      resource.size_bytes != null ? formatSize(resource.size_bytes) : null,
    ]
      .filter(Boolean)
      .join(" · ") || "—";
  const uploadedByName = titleCase(resource.uploaded_by.name);
  const uploadedValue =
    [
      uploadedByName,
      formatUploadedDate(resource.published_at ?? resource.created_at),
    ]
      .filter(Boolean)
      .join(" · ") || "—";

  const linkedValue =
    usedInPlans != null
      ? `${usedInPlans} lesson ${usedInPlans === 1 ? "plan" : "plans"}`
      : "—";

  const { mutate: archive, isPending: isArchiving } = useArchiveResource(
    resource.id
  );
  const { mutate: publish, isPending: isPublishing } = usePublishResource(
    resource.id
  );
  const { mutate: deleteResource, isPending: isDeleting } = useDeleteResource();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const isPublished = resource.status === "published";
  const canPublish =
    resource.status === "draft" || resource.status === "archived";

  const handleArchive = () => {
    archive(undefined, {
      onSuccess: () => toast.success("Resource archived."),
    });
  };

  const handlePublish = () => {
    publish(undefined, {
      onSuccess: () => toast.success("Resource published."),
    });
  };

  const handleDelete = () => {
    deleteResource(
      { id: resource.id },
      {
        onSuccess: () => {
          toast.success("Resource deleted.");
          setDeleteOpen(false);
        },
      }
    );
  };

  return (
    <div
      className={cn(
        "w-full h-fit rounded-[16px] border border-grays-borders bg-white p-5",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-ml",
              kindStyle.tile
            )}
          >
            <KindIcon variant="Bulk" size={24} className={kindStyle.accent} />
          </span>
          <Text
            as="span"
            scale="caption"
            weight="accent"
            className={cn("rounded-[6px] px-2 py-1 uppercase", kindStyle.badge)}
          >
            {kindLabel}
          </Text>
        </div>

        <span
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-[12px] px-2.5 py-0.5",
            statusStyle.pill
          )}
        >
          <span className={cn("size-1.5 rounded-full", statusStyle.dot)} />
          <Text as="span" scale="captionMobile" className={statusStyle.text}>
            {resource.status_label}
          </Text>
        </span>
      </div>

      <Text
        as="h2"
        scale="highlight"
        weight="accent"
        className="mt-4 text-neutrals-900"
      >
        {titleCase(resource.title)}
      </Text>

      {resource.description && (
        <div className="mt-3 flex items-start gap-2 rounded-ml bg-primary-bg px-3 py-2.5">
          <DocumentText
            variant="Bulk"
            size={14}
            className="mt-0.5 shrink-0 text-neutrals-500"
          />
          <Text as="span" scale="captionMobile" className="text-neutrals-700">
            {resource.description}
          </Text>
        </div>
      )}

      <div className="my-4 border-t border-grays-borders" />

      <div className="grid grid-cols-2 gap-x-4 gap-y-4">
        <InfoField label="Subject" value={resource.subject?.name ?? "—"} />
        <InfoField
          label="Arm"
          value={resource.class_section?.name ?? "Every arm"}
        />
        <InfoField label="Topic" value={resource.topic?.title ?? "—"} />
        <InfoField label="Linked in" value={linkedValue} />

        <div className="col-span-2 flex flex-col gap-1">
          <Text as="span" scale="captionMobile" className="text-neutrals-500">
            File
          </Text>
          <div className="flex items-center gap-2 rounded-ml bg-primary-bg px-3 py-2.5">
            <DocumentText
              variant="Bulk"
              size={14}
              className="shrink-0 text-neutrals-500"
            />
            <Text
              as="span"
              scale="captionMobile"
              className="truncate text-neutrals-700"
            >
              {fileValue}
            </Text>
          </div>
        </div>

        <InfoField
          label="Uploaded"
          value={uploadedValue}
          className="col-span-2"
        />
      </div>

      <div className="mt-5 border-t w-full border-grays-borders pt-4">
        <div className="w-full flex items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() =>
                window.open(
                  `/api/v1/learning-resources/${resource.id}/download`,
                  "_blank"
                )
              }
              leftIcon={<IconExternalLink size={18} />}
            >
              Open
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setEditOpen(true)}
            >
              Edit
            </Button>
            {isPublished && (
              <Button
                size="sm"
                variant="secondary"
                onClick={handleArchive}
                loading={isArchiving}
                disabled={isArchiving}
              >
                Archive
              </Button>
            )}
            {canPublish && (
              <Button
                size="sm"
                variant="secondary"
                onClick={handlePublish}
                loading={isPublishing}
                disabled={isPublishing}
              >
                Publish
              </Button>
            )}
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setDeleteOpen(true)}
            className="ml-auto border-error-100! text-error-200! hover:bg-[#FDECEC]!"
          >
            Delete
          </Button>
        </div>
      </div>

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        loading={isDeleting}
        title="Delete this resource?"
        description={`"${titleCase(
          resource.title
        )}" will be permanently removed. This cannot be undone.`}
        confirmText="Yes, delete"
        cancelText="No, keep it"
      />

      <AddResourceModal
        open={editOpen}
        onOpenChange={setEditOpen}
        resource={resource}
      />
    </div>
  );
}
