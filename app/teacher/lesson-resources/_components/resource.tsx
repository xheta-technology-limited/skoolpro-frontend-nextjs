"use client";

import { Text } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { LearningResource } from "@/features/learning-resources/types/api/learning-resource";
import { Data, Link2, PresentionChart } from "iconsax-reactjs";
import { formatSize, getKindStyle, getStatusStyle } from "./resource-styles";
import {
  IconExternalLink,
  IconPaperclip,
  IconStack,
} from "@tabler/icons-react";
import { titleCase } from "@/lib/helpers";

const getHostname = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

interface ResourceCardProps {
  resource: LearningResource;
  active?: boolean;
  usedInPlans?: number;
  onClick?: () => void;
  className?: string;
}

export default function ResourceCard({
  resource,
  active = false,
  usedInPlans,
  onClick,
  className,
}: ResourceCardProps) {
  const kindStyle = getKindStyle(resource.kind);
  const statusStyle = getStatusStyle(resource.status);
  const KindIcon = kindStyle.icon;

  const kindLabel =
    kindStyle.label ||
    resource.kind_label ||
    (resource.kind ? resource.kind.toUpperCase() : "FILE");

  const subtitle = [
    resource.topic?.title,
    resource.class_section?.name ?? resource.subject?.name,
  ]
    .filter(Boolean)
    .join(" · ");

  const linkHost =
    resource.kind === "link" && resource.url ? getHostname(resource.url) : null;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "w-full max-h-fit rounded-ml border-2 bg-white p-4 text-left shadow-sm transition-colors overflow-hidden",
        active
          ? "border-[#0F007B]"
          : "border-grays-borders hover:border-primary-200",
        className
      )}
    >
      <span className="flex w-full items-start gap-4">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-ml",
            kindStyle.tile
          )}
        >
          <KindIcon size={24} className={kindStyle.accent} />
        </span>

        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex flex-wrap items-center gap-2">
            <Text
              as="span"
              scale="caption"
              weight="accent"
              className="truncate text-neutrals-900"
            >
              {titleCase(resource.title)}
            </Text>
            <Text
              as="span"
              scale="footnote"
              weight="accent"
              className={cn(
                "rounded-[6px] px-1.5 py-0.5 uppercase",
                kindStyle.badge
              )}
            >
              {kindLabel}
            </Text>
          </span>

          {subtitle && (
            <Text
              as="span"
              scale="caption"
              className="mt-1 truncate text-neutrals-600"
            >
              {subtitle}
            </Text>
          )}

          <span className="mt-2 flex flex-wrap items-center gap-4">
            {resource.size_bytes != null && (
              <span className="flex items-center gap-1.5 text-neutrals-600">
                <IconPaperclip size={14} />
                <Text as="span" scale="captionMobile">
                  {formatSize(resource.size_bytes)}
                </Text>
              </span>
            )}

            {linkHost && (
              <span className="flex items-center gap-1.5 text-neutrals-600">
                <IconExternalLink size={14} />
                <Text as="span" scale="captionMobile">
                  {linkHost}
                </Text>
              </span>
            )}

            {usedInPlans != null && (
              <span className="flex items-center gap-1.5 text-[#0F007B]">
                <IconStack size={14} />
                <Text
                  as="span"
                  scale="captionMobile"
                  weight="accent"
                  className="text-[#0F007B]"
                >
                  {`Used in ${usedInPlans} ${
                    usedInPlans === 1 ? "plan" : "plans"
                  }`}
                </Text>
              </span>
            )}
          </span>
        </span>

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
      </span>
    </button>
  );
}
