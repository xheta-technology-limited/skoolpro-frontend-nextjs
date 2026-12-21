"use client";

import {
  useMemo,
  useState,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import { Add, CloseCircle, DocumentText, DocumentUpload } from "iconsax-reactjs";
import { toast } from "sonner";

import { Button } from "@/components/ui/custom-button";
import AddResourceModal from "@/app/teacher/lesson-resources/_components/modals/add-resource";
import { useSetLessonPlanResources } from "@/features/lesson-plans/api/set-lesson-plan-resources";
import type { LessonPlanDetail } from "@/features/lesson-plans/types/api/lesson-plan";
import type { LearningResource } from "@/features/learning-resources/types/api/learning-resource";
import { cn } from "@/lib/utils";

import LibraryResourcePicker, {
  type LibraryResourceScope,
} from "./library-resource-picker";
import ReviewHistoryCard from "./review-history-card";
import SideCard from "./side-card";

const MAX_RESOURCES = 30;

type ResourceLike = {
  id: string;
  title: string;
  kind?: string;
  kind_label?: string;
  size_bytes: number | null;
  url: string | null;
  topic?: { title: string } | null;
};

type CardResource = {
  id: string;
  title: string;
  kind: string;
  kindLabel: string;
  sizeBytes: number | null;
  url: string | null;
  topicTitle: string | null;
};

function toCardResource(resource: ResourceLike): CardResource {
  return {
    id: resource.id,
    title: resource.title,
    kind: resource.kind ?? "",
    kindLabel:
      resource.kind_label || (resource.kind ?? "").toUpperCase() || "Resource",
    sizeBytes: resource.size_bytes,
    url: resource.url,
    topicTitle: resource.topic?.title ?? null,
  };
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function resourceMeta(resource: CardResource): string | null {
  if (resource.kind === "link" && resource.url) {
    try {
      return new URL(resource.url).hostname.replace(/^www\./, "");
    } catch {
      return resource.url;
    }
  }

  const parts: string[] = [];
  if (resource.sizeBytes !== null) parts.push(formatSize(resource.sizeBytes));
  if (resource.topicTitle) parts.push(resource.topicTitle);
  return parts.length > 0 ? parts.join(" · ") : null;
}

type SideCardsProps = {
  /** Existing plan whose linked resources are shown and edited. */
  plan?: LessonPlanDetail;
  readOnly?: boolean;
  /** A parent save is in flight; resource edits wait for it. */
  saving?: boolean;
  resourceScope?: LibraryResourceScope | null;
  /** New plans stage resources locally until the draft is created. */
  pendingResources?: LearningResource[];
  onPendingResourcesChange?: (resources: LearningResource[]) => void;
};

/**
 * The narrow column beside the panels. Resources are linked to existing plans
 * through the plan resources endpoint; a new plan stages them locally until its
 * draft is created.
 */
export default function SideCards({
  plan,
  readOnly = false,
  saving: parentSaving = false,
  resourceScope,
  pendingResources = [],
  onPendingResourcesChange,
}: SideCardsProps) {
  const setResources = useSetLessonPlanResources();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [optimistic, setOptimistic] = useState<{
    base: LessonPlanDetail["resources"];
    ids: string[];
  } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const canEdit = !readOnly;
  const saving = setResources.isPending || parentSaving;

  const planResources = useMemo(
    () =>
      [...(plan?.resources ?? [])].sort(
        (a, b) => (a.sequence ?? 0) - (b.sequence ?? 0)
      ),
    [plan?.resources]
  );

  const optimisticIds =
    optimistic && optimistic.base === planResources ? optimistic.ids : null;

  const planDisplayBase = useMemo(
    () => planResources.map(toCardResource),
    [planResources]
  );

  const planDisplay = optimisticIds
    ? optimisticIds
        .map((id) => planDisplayBase.find((resource) => resource.id === id))
        .filter((resource): resource is CardResource => Boolean(resource))
    : planDisplayBase;

  const resources = plan ? planDisplay : pendingResources.map(toCardResource);

  const persistPlanOrder = async (ids: string[]): Promise<boolean> => {
    if (!plan || !canEdit) return false;
    const previousIds = planDisplayBase.map((resource) => resource.id);
    setOptimistic({ base: planResources, ids });

    try {
      await setResources.mutateAsync({ planId: plan.id, resourceIds: ids });
      return true;
    } catch {
      // lib/api already surfaced the error; restore the last saved order.
      setOptimistic({ base: planResources, ids: previousIds });
      return false;
    }
  };

  const moveResource = async (from: number, to: number) => {
    if (!canEdit || saving || from === to) return;

    if (plan) {
      const ids = resources.map((resource) => resource.id);
      const [moved] = ids.splice(from, 1);
      if (!moved) return;
      ids.splice(to, 0, moved);
      await persistPlanOrder(ids);
      return;
    }

    const next = [...pendingResources];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    onPendingResourcesChange?.(next);
  };

  const removeResource = (id: string) => {
    if (!canEdit || saving) return;

    if (plan) {
      const ids = resources
        .filter((resource) => resource.id !== id)
        .map((resource) => resource.id);
      void persistPlanOrder(ids);
      return;
    }

    onPendingResourcesChange?.(
      pendingResources.filter((resource) => resource.id !== id)
    );
  };

  const handleCreated = (
    resource: LearningResource,
    published: boolean
  ) => {
    if (!published) {
      toast.info(
        "Saved to the library as a draft. Publish it before adding it to a lesson plan."
      );
      return;
    }
    if (!canEdit) return;

    if (resources.length >= MAX_RESOURCES) {
      toast.error("A lesson plan can include up to 30 resources.");
      return;
    }

    if (plan) {
      const ids = [...resources.map((item) => item.id), resource.id];
      void persistPlanOrder(ids);
      return;
    }

    onPendingResourcesChange?.([...pendingResources, resource]);
  };

  const handleLinkLibraryResources = async (
    selected: LearningResource[]
  ): Promise<boolean> => {
    if (!canEdit || saving) return false;

    const existingIds = new Set(resources.map((resource) => resource.id));
    const fresh = selected.filter(
      (resource) => !existingIds.has(resource.id)
    );
    if (fresh.length === 0) return true;

    if (resources.length + fresh.length > MAX_RESOURCES) {
      toast.error("A lesson plan can include up to 30 resources.");
      return false;
    }

    if (plan) {
      return persistPlanOrder([
        ...resources.map((resource) => resource.id),
        ...fresh.map((resource) => resource.id),
      ]);
    }

    onPendingResourcesChange?.([...pendingResources, ...fresh]);
    return true;
  };

  const handleDragStart = (
    event: DragEvent<HTMLSpanElement>,
    index: number
  ) => {
    if (!canEdit || saving) return;
    setDragIndex(index);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  };

  const handleDrop = (
    event: DragEvent<HTMLLIElement>,
    targetIndex: number
  ) => {
    if (!canEdit || saving) return;
    event.preventDefault();
    if (dragIndex !== null && dragIndex !== targetIndex) {
      void moveResource(dragIndex, targetIndex);
    }
    setDragIndex(null);
  };

  const handleHandleKeyDown = (
    event: KeyboardEvent<HTMLSpanElement>,
    index: number
  ) => {
    if (!canEdit || saving) return;
    if (event.key === "ArrowUp" && index > 0) {
      event.preventDefault();
      void moveResource(index, index - 1);
    } else if (event.key === "ArrowDown" && index < resources.length - 1) {
      event.preventDefault();
      void moveResource(index, index + 1);
    }
  };

  const scopeLabel = resourceScope
    ? ` for ${resourceScope.subject} · ${resourceScope.classSection}`
    : "";
  const description = canEdit
    ? `Published resources${scopeLabel}. Up to 30. Drag to change the order families see.`
    : `Published resources${scopeLabel}.`;

  return (
    <>
      <div className="flex flex-col gap-2">
        <SideCard title={`Learning resources ${resources.length}`}>
          <p className="text-[12px] leading-[1.3] text-neutrals-700">
            {description}
          </p>

          {resources.length > 0 && (
            <ul className="flex flex-col gap-2">
              {resources.map((resource, index) => {
                const meta = resourceMeta(resource);
                return (
                  <li
                    key={resource.id}
                    onDragOver={
                      canEdit && !saving
                        ? (event) => {
                            if (dragIndex === null) return;
                            event.preventDefault();
                            event.dataTransfer.dropEffect = "move";
                          }
                        : undefined
                    }
                    onDrop={
                      canEdit && !saving
                        ? (event) => handleDrop(event, index)
                        : undefined
                    }
                    className={cn(
                      "flex items-center gap-1.5",
                      dragIndex === index && "opacity-50"
                    )}
                  >
                    <span
                      role={canEdit ? "button" : undefined}
                      tabIndex={canEdit ? 0 : undefined}
                      draggable={canEdit && !saving}
                      aria-hidden={canEdit ? undefined : true}
                      aria-label={
                        canEdit
                          ? `Reorder resource ${index + 1}. Drag or use the up and down arrow keys.`
                          : undefined
                      }
                      onDragStart={
                        canEdit
                          ? (event) => handleDragStart(event, index)
                          : undefined
                      }
                      onDragEnd={
                        canEdit ? () => setDragIndex(null) : undefined
                      }
                      onKeyDown={
                        canEdit
                          ? (event) => handleHandleKeyDown(event, index)
                          : undefined
                      }
                      className={cn(
                        "flex shrink-0 items-center justify-center text-neutrals-900 outline-none select-none",
                        canEdit &&
                          "cursor-grab touch-none focus-visible:ring-2 focus-visible:ring-primary-500 active:cursor-grabbing",
                        saving && canEdit && "cursor-wait opacity-60"
                      )}
                    >
                      <DocumentText variant="Bulk" size={20} />
                    </span>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[14px] leading-[1.3] break-words text-neutrals-900">
                        <span>{resource.kindLabel} · </span>
                        <span className="font-semibold">{resource.title}</span>
                      </span>
                      {meta && (
                        <span className="text-[14px] leading-[1.3] break-words text-neutrals-400">
                          {meta}
                        </span>
                      )}
                    </div>

                    {canEdit && (
                      <button
                        type="button"
                        aria-label={`Remove resource ${resource.title}`}
                        disabled={saving}
                        onClick={() => removeResource(resource.id)}
                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-primary transition-colors hover:bg-primary-bg focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CloseCircle variant="Bulk" size={20} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {canEdit && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Add variant="Bulk" size={16} />}
                disabled={saving || resources.length >= MAX_RESOURCES}
                onClick={() => setLibraryOpen(true)}
              >
                Link from library
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<DocumentUpload variant="Bulk" size={16} />}
                disabled={saving || resources.length >= MAX_RESOURCES}
                onClick={() => setUploadOpen(true)}
              >
                Upload new
              </Button>
            </div>
          )}
        </SideCard>

        {plan && <ReviewHistoryCard plan={plan} />}

        <SideCard title="After it's published">
          <p className="text-[12px] leading-[1.3] text-neutrals-700">
            The plan locks. You can still add a{" "}
            <span className="font-semibold">reflection</span> on how the lesson
            went — the only field editable after publishing.
          </p>
        </SideCard>
      </div>

      <AddResourceModal
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onCreated={handleCreated}
      />

      {libraryOpen && (
        <LibraryResourcePicker
          open
          onOpenChange={setLibraryOpen}
          scope={resourceScope ?? null}
          linkedResourceIds={resources.map((resource) => resource.id)}
          remainingSlots={Math.max(0, MAX_RESOURCES - resources.length)}
          submitting={saving}
          onConfirm={handleLinkLibraryResources}
        />
      )}
    </>
  );
}
