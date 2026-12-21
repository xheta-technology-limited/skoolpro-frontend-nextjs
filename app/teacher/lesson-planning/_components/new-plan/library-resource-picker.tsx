"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TickSquare } from "iconsax-reactjs";

import { Spinner } from "@/components/animations";
import { Pagination } from "@/components/common";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import FormModal from "@/components/ui/form-modal";
import { SearchInput } from "@/components/ui/form/input";
import {
  formatSize,
  getKindStyle,
} from "@/app/teacher/lesson-resources/_components/resource-styles";
import { useListResources } from "@/features/learning-resources/api/list-resources";
import type { LearningResource } from "@/features/learning-resources/types/api/learning-resource";
import { cn } from "@/lib/utils";

/** The plan context the library picker filters published resources by. */
export type LibraryResourceScope = {
  subject: string;
  classSection: string;
  subjectId: string;
  classSectionId: string;
  subjectLevelAssignmentId?: string;
};

type LibraryResourcePickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scope: LibraryResourceScope | null;
  linkedResourceIds: string[];
  remainingSlots: number;
  submitting?: boolean;
  onConfirm: (
    resources: LearningResource[]
  ) => Promise<boolean> | boolean;
};

const PAGE_SIZE = 10;

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function resourceMeta(resource: LearningResource): string | null {
  if (resource.kind === "link" && resource.url) {
    return getHostname(resource.url);
  }

  const parts: string[] = [];
  if (resource.topic?.title) parts.push(resource.topic.title);
  const owner = resource.class_section?.name ?? resource.subject?.name;
  if (owner) parts.push(owner);
  if (resource.size_bytes !== null) parts.push(formatSize(resource.size_bytes));
  return parts.length > 0 ? parts.join(" · ") : null;
}

/**
 * Picks existing published library resources to link to a lesson plan.
 * Scope matches the plan's subject, level and arm, like the resources endpoint.
 */
export default function LibraryResourcePicker({
  open,
  onOpenChange,
  scope,
  linkedResourceIds,
  remainingSlots,
  submitting = false,
  onConfirm,
}: LibraryResourcePickerProps) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<
    Record<string, LearningResource>
  >({});
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, []);

  const linkedIds = useMemo(
    () => new Set(linkedResourceIds),
    [linkedResourceIds]
  );
  const selectedResources = useMemo(
    () => Object.values(selected),
    [selected]
  );
  const selectedCount = selectedResources.length;

  const params = useMemo(
    () => ({
      status: "published",
      subject_level_assignment_id: scope?.subjectLevelAssignmentId,
      class_section_id: scope?.classSectionId,
      q: query,
      page,
      per_page: PAGE_SIZE,
    }),
    [
      scope?.subjectLevelAssignmentId,
      scope?.classSectionId,
      query,
      page,
    ]
  );

  const resourcesQuery = useListResources(params, {
    enabled: open && Boolean(scope),
    refetchOnWindowFocus: false,
  });

  const resources = useMemo(() => {
    const list = resourcesQuery.data?.data ?? [];
    if (!scope || scope.subjectLevelAssignmentId) return list;

    // Shared plans can sit outside the viewer's current allocations, so the
    // assignment id is unknown. Keep the subject narrow client-side; the API
    // still validates the exact level and arm when linking.
    return list.filter(
      (resource) =>
        resource.subject?.id === scope.subjectId ||
        resource.subject?.name === scope.subject
    );
  }, [resourcesQuery.data, scope]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && submitting) return;
    onOpenChange(nextOpen);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }
    searchDebounceRef.current = setTimeout(() => {
      const trimmed = value.trim();
      setQuery(trimmed.length >= 3 ? trimmed : undefined);
      setPage(1);
    }, 300);
  };

  const toggleResource = (resource: LearningResource) => {
    if (submitting || linkedIds.has(resource.id)) return;

    setSelected((current) => {
      if (current[resource.id]) {
        const next = { ...current };
        delete next[resource.id];
        return next;
      }
      if (Object.keys(current).length >= remainingSlots) return current;
      return { ...current, [resource.id]: resource };
    });
  };

  const handleConfirm = async () => {
    if (selectedCount === 0 || submitting) return;
    let linked = false;
    try {
      linked = await onConfirm(selectedResources);
    } catch {
      linked = false;
    }
    if (linked) {
      onOpenChange(false);
    }
  };

  const total = resourcesQuery.data?.meta?.total ?? 0;
  const hasSearch = Boolean(query);

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Link from library"
      description={
        scope
          ? `Published resources for ${scope.subject} · ${scope.classSection}.`
          : "Published resources for this lesson plan."
      }
      maxWidth="max-w-175.25"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SearchInput
            className="w-full sm:min-w-75 sm:flex-1"
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search resource title"
            maxLength={100}
            disabled={submitting}
          />
          <Text as="span" scale="captionMobile" className="text-neutrals-600">
            {selectedCount > 0
              ? `${selectedCount} selected · ${remainingSlots} slots left`
              : `${remainingSlots} slots left`}
          </Text>
        </div>

        <div className="min-h-80 max-h-100 overflow-y-auto pr-1">
          {!scope ? (
            <p className="py-16 text-center text-[14px] text-neutrals-600">
              Choose a class for this plan before linking library resources.
            </p>
          ) : resourcesQuery.isPending ? (
            <div className="flex h-80 items-center justify-center">
              <Spinner size={56} />
            </div>
          ) : resourcesQuery.isError ? (
            <div className="flex h-80 flex-col items-center justify-center gap-3 text-center">
              <p className="text-[14px] text-neutrals-700">
                Couldn&apos;t load library resources.
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={resourcesQuery.isRefetching}
                onClick={() => resourcesQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : resources.length === 0 ? (
            <div className="flex h-80 items-center justify-center px-6 text-center">
              <p className="text-[14px] leading-[1.4] text-neutrals-600">
                {hasSearch
                  ? "No published resources match your search."
                  : "No published resources are available for this class yet."}
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {resources.map((resource) => {
                const linked = linkedIds.has(resource.id);
                const isSelected = Boolean(selected[resource.id]);
                const atLimit =
                  !isSelected && selectedCount >= remainingSlots;
                const disabled = submitting || linked || atLimit;
                const kindStyle = getKindStyle(resource.kind);
                const KindIcon = kindStyle.icon;
                const kindLabel =
                  resource.kind_label ||
                  kindStyle.label ||
                  resource.kind.toUpperCase();
                const meta = resourceMeta(resource);

                return (
                  <li key={resource.id}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      disabled={disabled}
                      onClick={() => toggleResource(resource)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-ml border-2 bg-white p-3 text-left transition-colors",
                        isSelected
                          ? "border-primary-500 bg-primary-bg"
                          : "border-grays-borders hover:border-primary-200",
                        disabled && "cursor-not-allowed",
                        (linked || atLimit || submitting) &&
                          !isSelected &&
                          "opacity-65"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-ml",
                          kindStyle.tile
                        )}
                      >
                        <KindIcon
                          size={22}
                          variant="Bulk"
                          className={kindStyle.accent}
                        />
                      </span>

                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex flex-wrap items-center gap-2">
                          <Text
                            as="span"
                            scale="caption"
                            weight="accent"
                            className="break-words text-neutrals-900"
                          >
                            {resource.title}
                          </Text>
                          <span
                            className={cn(
                              "rounded-[6px] px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                              kindStyle.badge
                            )}
                          >
                            {kindLabel}
                          </span>
                        </span>
                        {meta && (
                          <Text
                            as="span"
                            scale="captionMobile"
                            className="break-words text-neutrals-600"
                          >
                            {meta}
                          </Text>
                        )}
                      </span>

                      <span className="flex shrink-0 items-center gap-1 self-center">
                        {linked ? (
                          <Text
                            as="span"
                            scale="captionMobile"
                            className="text-neutrals-500"
                          >
                            Already linked
                          </Text>
                        ) : (
                          <TickSquare
                            variant={isSelected ? "Bold" : "Linear"}
                            size={20}
                            className={cn(
                              isSelected
                                ? "text-primary-500"
                                : "text-neutrals-300"
                            )}
                          />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {scope &&
          !resourcesQuery.isError &&
          (resourcesQuery.data?.meta?.total ?? 0) > PAGE_SIZE && (
            <Pagination
              currentPage={page}
              totalItems={total}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
              className="rounded-ml bg-transparent p-0"
            />
          )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Text as="span" scale="captionMobile" className="text-neutrals-600">
            A lesson plan can include up to 30 resources.
          </Text>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={submitting}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              loading={submitting}
              disabled={
                selectedCount === 0 || selectedCount > remainingSlots
              }
              onClick={handleConfirm}
            >
              {selectedCount > 0
                ? `Link ${selectedCount} ${
                    selectedCount === 1 ? "resource" : "resources"
                  }`
                : "Link resources"}
            </Button>
          </div>
        </div>
      </div>
    </FormModal>
  );
}
