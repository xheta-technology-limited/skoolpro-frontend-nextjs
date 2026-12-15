"use client";

import { useState, type ReactNode } from "react";
import { AddSquare, DocumentUpload, Lock1 } from "iconsax-reactjs";
import { toast } from "sonner";

import { useModalSession } from "@/app/super-admin/curricula/_components/use-modal-session";
import { Spinner } from "@/components/animations";
import { DeleteModal } from "@/components/common";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { useDeleteStandard } from "@/features/curricula/api/delete-standard";
import { useDeleteStandardSet } from "@/features/curricula/api/delete-standard-set";
import { useGetStandardSet } from "@/features/curricula/api/get-standard-set";
import { useInstallStandardCatalogue } from "@/features/curricula/api/install-standard-catalogue";
import { useListStandardCatalogues } from "@/features/curricula/api/list-standard-catalogues";
import { useListStandardSets } from "@/features/curricula/api/list-standard-sets";
import { useUpdateStandardSet } from "@/features/curricula/api/update-standard-set";
import { StandardCatalogue } from "@/features/curricula/types/api/standard-catalogue";
import {
  Standard,
  StandardSet,
} from "@/features/curricula/types/api/standard-set";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

import AddStandardModal from "./modals/add-standard-modal";
import EditStandardModal from "./modals/edit-standard-modal";
import ImportStandardsModal from "./modals/import-standards-modal";
import RenameStandardSetModal from "./modals/rename-standard-set-modal";
import StandardActionsMenu from "./standard-actions-menu";

type BadgeTone = "info" | "muted";

const BADGE_TONES: Record<BadgeTone, string> = {
  info: "bg-[#EEF0FF] text-primary",
  muted: "bg-neutrals-100 text-neutrals-700",
};

const PILL_CLASS =
  "border-transparent! bg-white! text-primary-800! hover:bg-white!";

const DANGER_PILL_CLASS =
  "border-transparent! bg-white! text-[#D92D20]! hover:bg-white!";

/** Row callbacks shared by a set's top-level standards and their children. */
type StandardRowActions = {
  editable: boolean;
  onEdit: (standard: Standard) => void;
  onDelete: (standard: Standard) => void;
};

const NAME_CLASS =
  "text-[0.875rem] font-normal leading-[1.2] text-neutrals-900";

function plural(count: number, singular: string) {
  return `${count} ${singular}${count === 1 ? "" : "s"}`;
}

function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-[12px] px-2 py-0.5 text-[0.625rem] font-medium leading-[1.4]",
        BADGE_TONES[tone]
      )}
    >
      {label}
    </span>
  );
}

function LockedLabel() {
  return (
    <span className="flex shrink-0 items-center gap-1 text-[0.75rem] text-neutrals-700">
      <Lock1 variant="Bold" size={10} className="text-warning-200" />
      Locked
    </span>
  );
}

interface PanelProps {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}

/** Lavender card: header, a white strip, then the list on lavender. */
function Panel({ title, actions, children }: PanelProps) {
  return (
    <section className="overflow-hidden rounded-ml border border-[#F0EBFB] bg-primary-bg">
      <div className="flex min-h-15 flex-wrap items-center justify-between gap-3 border-b border-[#F0EBFB] px-4 py-3">
        <Text weight="accent" scale="caption" className="text-neutrals-900">
          {title}
        </Text>
        {actions}
      </div>

      {/* white strip between the header and the list */}
      <div className="h-3 bg-white" aria-hidden="true" />

      <div className="flex flex-col gap-2 p-2">{children}</div>
    </section>
  );
}

function SectionMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-24 items-center justify-center rounded-m bg-white px-4 text-center text-[0.8125rem] text-neutrals-700">
      {children}
    </div>
  );
}

function SectionLoading({ size = 32 }: { size?: number }) {
  return (
    <div className="flex min-h-24 items-center justify-center rounded-m bg-white">
      <Spinner size={size} />
    </div>
  );
}

function SectionError({
  message,
  onRetry,
  loading,
}: {
  message: string;
  onRetry: () => void;
  loading?: boolean;
}) {
  return (
    <div className="flex min-h-24 flex-col items-center justify-center gap-3 rounded-m bg-white px-4 text-center text-[0.8125rem] text-neutrals-700">
      <span>{message}</span>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        loading={loading}
        onClick={onRetry}
      >
        Retry
      </Button>
    </div>
  );
}

function SetCard({
  set,
  selected,
  onSelect,
}: {
  set: StandardSet;
  selected: boolean;
  onSelect: () => void;
}) {
  const badge = !set.is_active ? (
    <Badge label="Inactive" tone="muted" />
  ) : set.read_only ? (
    <LockedLabel />
  ) : (
    <Badge label="School" tone="info" />
  );

  const meta = `${set.source === "shipped" ? "Shipped" : "School"} · ${
    set.source_version ? `${set.source_version} · ` : ""
  }${plural(set.standards_count, "standard")}`;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "rounded-m border bg-white p-3 text-left transition-colors",
        selected
          ? "border-primary-200"
          : "border-transparent hover:border-primary-100"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Text scale="footnote" className={cn("min-w-0", NAME_CLASS)}>
          {set.name}
        </Text>
        {badge}
      </div>
      <Text scale="footnote" className="mt-1.5 text-neutrals-700">
        {meta}
      </Text>
    </button>
  );
}

function CatalogueCard({
  catalogue,
  installing,
  disabled,
  onInstall,
}: {
  catalogue: StandardCatalogue;
  installing: boolean;
  disabled: boolean;
  onInstall: (catalogue: StandardCatalogue) => void;
}) {
  const meta = `${catalogue.source_version} · ${plural(
    catalogue.standards,
    "standard"
  )} · ${catalogue.installed ? "installed" : "not installed"}`;

  return (
    <div
      className={cn(
        "rounded-m border bg-white p-3",
        catalogue.installed ? "border-primary-200" : "border-transparent"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Text scale="footnote" className={cn("min-w-0", NAME_CLASS)}>
          {catalogue.name}
        </Text>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onInstall(catalogue)}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-primary-800 px-2.5 py-0.5 text-[0.6875rem] text-primary-800 transition-colors hover:bg-primary-bg disabled:cursor-not-allowed disabled:opacity-60"
        >
          {installing && <Spinner size={12} />}
          {catalogue.installed ? "Re-install" : "Install"}
        </button>
      </div>
      <Text scale="footnote" className="mt-1.5 text-neutrals-700">
        {meta}
      </Text>
    </div>
  );
}

function StandardNode({
  standard,
  depth,
  editable,
  onEdit,
  onDelete,
}: {
  standard: Standard;
  depth: number;
} & StandardRowActions) {
  return (
    <>
      <div
        className={cn(
          "flex items-start gap-3 py-1 pr-2",
          standard.retired && "opacity-60"
        )}
        style={{ paddingLeft: `${depth * 16}px` }}
      >
        <span className="w-14 shrink-0 text-[0.6875rem] leading-[1.4] text-neutrals-600">
          {standard.code}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Text scale="footnote" className="text-neutrals-800">
            {standard.description}
          </Text>
          {standard.level_label && (
            <span className="text-[0.6875rem] text-neutrals-500">
              {standard.level_label}
            </span>
          )}
        </div>
        {standard.retired && <Badge label="Retired" tone="muted" />}
        {editable && (
          <StandardActionsMenu
            label={standard.code}
            canDelete={standard.children.length === 0}
            onEdit={() => onEdit(standard)}
            onDelete={() => onDelete(standard)}
          />
        )}
      </div>

      {standard.children.map((child) => (
        <StandardNode
          key={child.id}
          standard={child}
          depth={depth + 1}
          editable={editable}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </>
  );
}

function StandardGroup({
  standard,
  editable,
  onEdit,
  onDelete,
}: { standard: Standard } & StandardRowActions) {
  return (
    <div className="rounded-m border border-primary-100 bg-white px-3 py-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 rounded-[6px] bg-primary-100 px-2 py-1 text-[0.875rem] leading-[1.2] text-neutrals-900">
            {standard.code}
          </span>
          <Text
            scale="footnote"
            className={cn("truncate", NAME_CLASS)}
          >
            {standard.description}
          </Text>
          {standard.retired && <Badge label="Retired" tone="muted" />}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Text scale="footnote" className="shrink-0 text-neutrals-600">
            {plural(standard.children.length, "Standard")}
          </Text>
          {editable && (
            <StandardActionsMenu
              label={standard.code}
              canDelete={standard.children.length === 0}
              onEdit={() => onEdit(standard)}
              onDelete={() => onDelete(standard)}
            />
          )}
        </div>
      </div>

      <div className="mt-1">
        {standard.children.map((child) => (
          <StandardNode
            key={child.id}
            standard={child}
            depth={1}
            editable={editable}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}

/** Standard tab: standard-set sidebar plus the selected set's objectives. */
export default function StandardView() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addStandardOpen, setAddStandardOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [editStandard, setEditStandard] = useState<Standard | null>(null);
  const [standardToDelete, setStandardToDelete] = useState<Standard | null>(
    null
  );
  const [deleteSetOpen, setDeleteSetOpen] = useState(false);

  // Inactive sets stay in the list with an "Inactive" badge so they can be
  // reactivated; only the pickers hide them.
  const setsQuery = useListStandardSets();
  const cataloguesQuery = useListStandardCatalogues();

  const {
    mutate: installCatalogue,
    isPending: isInstalling,
    variables: installVariables,
  } = useInstallStandardCatalogue();

  const { mutate: updateStandardSet, isPending: isUpdatingSet } =
    useUpdateStandardSet();

  const { mutate: deleteStandard, isPending: isDeletingStandard } =
    useDeleteStandard();
  const { mutate: deleteStandardSet, isPending: isDeletingSet } =
    useDeleteStandardSet();

  // One counter per dialog: closing the standard dialog must not stale a set
  // deletion that is still in flight, and vice versa.
  const deleteStandardSession = useModalSession();
  const deleteSetSession = useModalSession();

  const sets = setsQuery.data ?? [];
  const catalogues = cataloguesQuery.data ?? [];

  const handleInstall = (catalogue: StandardCatalogue) => {
    installCatalogue(
      { key: catalogue.key },
      {
        onSuccess: ({ meta }) => {
          const changed =
            meta.created + meta.updated + meta.restored + meta.retired;

          if (changed === 0) {
            toast.success("Already up to date.");
            return;
          }

          if (
            meta.updated === 0 &&
            meta.restored === 0 &&
            meta.retired === 0
          ) {
            toast.success(
              `Catalogue installed: ${plural(meta.created, "standard")}.`
            );
            return;
          }

          toast.success(
            `Catalogue updated — ${meta.created} new, ${meta.updated} updated, ${meta.restored} restored, ${meta.retired} retired.`
          );
        },
      }
    );
  };

  // Keep a selection even before the user clicks, and fall back to the first
  // set if the selected one disappears after a refetch.
  const selectedSet =
    sets.find((set) => set.id === selectedId) ?? sets[0] ?? null;
  const activeSetId = selectedSet?.id ?? "";

  const detailQuery = useGetStandardSet(activeSetId, {
    enabled: Boolean(activeSetId),
  });

  // Shipped sets can only toggle `is_active`. The caller picks the target
  // state, so a background refetch can't flip a confirmed deactivation into a
  // reactivation.
  const handleSetActive = (active: boolean) => {
    if (!selectedSet) return;

    updateStandardSet(
      { standardSetId: selectedSet.id, data: { is_active: active } },
      {
        onSuccess: () => {
          toast.success(
            active ? "Standard set reactivated" : "Standard set deactivated"
          );
          setDeactivateOpen(false);
        },
      }
    );
  };

  const handleDeleteStandard = () => {
    if (!standardToDelete) return;

    const token = deleteStandardSession.start();

    deleteStandard(
      { standardId: standardToDelete.id },
      {
        onSuccess: () => {
          toast.success("Standard deleted");

          // Don't close a dialog the user reopened for another standard.
          if (deleteStandardSession.isCurrent(token)) setStandardToDelete(null);
        },
        onError: (error) => {
          // lib/api already toasts HTTP errors; surface only the ones it can't.
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't delete the standard. Please try again.");
          }
        },
      }
    );
  };

  const handleDeleteSet = () => {
    if (!selectedSet) return;

    const token = deleteSetSession.start();

    deleteStandardSet(
      { standardSetId: selectedSet.id },
      {
        onSuccess: () => {
          toast.success("Standard set deleted");

          if (!deleteSetSession.isCurrent(token)) return;

          setDeleteSetOpen(false);
          // The selection falls back to the first remaining set.
          setSelectedId(null);
        },
        onError: (error) => {
          if (!(error instanceof ApiError)) {
            toast.error("Couldn't delete the standard set. Please try again.");
          }
        },
      }
    );
  };

  return (
    <>
      <Text scale="caption" className="text-neutrals-700">
        Official or school curriculum standards that learning objectives link
        to. Install a catalogue shipped with SkoolPro (read-only), or create
        your own set and import it from a spreadsheet.
      </Text>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[280px_1fr]">
        <div className="flex flex-col gap-6">
          <Panel title="Standard sets">
            {setsQuery.isPending ? (
              <SectionLoading />
            ) : setsQuery.isError ? (
              <SectionError
                message="Couldn't load standard sets."
                onRetry={() => setsQuery.refetch()}
                loading={setsQuery.isRefetching}
              />
            ) : sets.length === 0 ? (
              <SectionMessage>No standard sets yet.</SectionMessage>
            ) : (
              sets.map((set) => (
                <SetCard
                  key={set.id}
                  set={set}
                  selected={set.id === activeSetId}
                  onSelect={() => setSelectedId(set.id)}
                />
              ))
            )}
          </Panel>

          <Panel title="Catalogues from SkoolPro">
            {cataloguesQuery.isPending ? (
              <SectionLoading />
            ) : cataloguesQuery.isError ? (
              <SectionError
                message="Couldn't load catalogues."
                onRetry={() => cataloguesQuery.refetch()}
                loading={cataloguesQuery.isRefetching}
              />
            ) : catalogues.length === 0 ? (
              <SectionMessage>No catalogues available.</SectionMessage>
            ) : (
              catalogues.map((catalogue) => (
                <CatalogueCard
                  key={catalogue.key}
                  catalogue={catalogue}
                  installing={
                    isInstalling && installVariables?.key === catalogue.key
                  }
                  disabled={isInstalling}
                  onInstall={handleInstall}
                />
              ))
            )}
          </Panel>
        </div>

        <Panel
          title={selectedSet?.name ?? "Standard set"}
          actions={
            <div className="flex gap-2">
              {selectedSet?.read_only ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={!selectedSet}
                  className={PILL_CLASS}
                  onClick={() =>
                    selectedSet?.is_active
                      ? setDeactivateOpen(true)
                      : handleSetActive(true)
                  }
                >
                  {selectedSet?.is_active ? "Deactivate" : "Reactivate"}
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!selectedSet}
                    className={PILL_CLASS}
                    onClick={() => setRenameOpen(true)}
                  >
                    Rename
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!selectedSet}
                    className={PILL_CLASS}
                    leftIcon={<AddSquare variant="Bulk" size={16} />}
                    onClick={() => setAddStandardOpen(true)}
                  >
                    Standard
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!selectedSet}
                    className={PILL_CLASS}
                    leftIcon={<DocumentUpload variant="Bulk" size={16} />}
                    onClick={() => setImportOpen(true)}
                  >
                    Import
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!selectedSet}
                    className={DANGER_PILL_CLASS}
                    onClick={() => setDeleteSetOpen(true)}
                  >
                    Delete
                  </Button>
                </>
              )}
            </div>
          }
        >
          {!activeSetId ? (
            <SectionMessage>Select a standard set.</SectionMessage>
          ) : detailQuery.isPending ? (
            <SectionLoading size={40} />
          ) : detailQuery.isError ? (
            <SectionError
              message="Couldn't load this set."
              onRetry={() => detailQuery.refetch()}
              loading={detailQuery.isRefetching}
            />
          ) : detailQuery.data.standards.length === 0 ? (
            <SectionMessage>This set has no standards yet.</SectionMessage>
          ) : (
            detailQuery.data.standards.map((standard) => (
              <StandardGroup
                key={standard.id}
                standard={standard}
                editable={!selectedSet?.read_only}
                onEdit={setEditStandard}
                onDelete={setStandardToDelete}
              />
            ))
          )}
        </Panel>
      </div>

      {selectedSet && (
        <AddStandardModal
          open={addStandardOpen}
          onOpenChange={setAddStandardOpen}
          standardSetId={selectedSet.id}
          standards={detailQuery.data?.standards ?? []}
        />
      )}

      {selectedSet && (
        <ImportStandardsModal
          open={importOpen}
          onOpenChange={setImportOpen}
          standardSetId={selectedSet.id}
        />
      )}

      {selectedSet && (
        <RenameStandardSetModal
          open={renameOpen}
          onOpenChange={setRenameOpen}
          standardSet={selectedSet}
        />
      )}

      <DeleteModal
        open={deactivateOpen}
        onOpenChange={setDeactivateOpen}
        onConfirm={() => handleSetActive(false)}
        title="Deactivate this set?"
        description={
          selectedSet
            ? `“${selectedSet.name}” will be hidden from the standard pickers. Objectives already linked to it keep their links, and you can reactivate it from this list at any time.`
            : ""
        }
        confirmText="Yes, deactivate"
        cancelText="No, keep it"
        loading={isUpdatingSet}
      />

      {editStandard && (
        <EditStandardModal
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setEditStandard(null);
          }}
          standard={editStandard}
        />
      )}

      <DeleteModal
        open={Boolean(standardToDelete)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            deleteStandardSession.invalidate();
            setStandardToDelete(null);
          }
        }}
        onConfirm={handleDeleteStandard}
        title="Delete this standard?"
        description={
          standardToDelete
            ? `“${standardToDelete.code} — ${standardToDelete.description}” will be removed from this set. Objectives that link to it block the delete.`
            : ""
        }
        confirmText="Yes, delete"
        cancelText="No, keep it"
        loading={isDeletingStandard}
      />

      <DeleteModal
        open={deleteSetOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) deleteSetSession.invalidate();
          setDeleteSetOpen(nextOpen);
        }}
        onConfirm={handleDeleteSet}
        title="Delete this standard set?"
        description={
          selectedSet
            ? `“${selectedSet.name}” and its ${plural(
                selectedSet.standards_count,
                "standard"
              )} will be removed. If objectives link to any of them the delete is blocked — deactivate the set instead.`
            : ""
        }
        confirmText="Yes, delete"
        cancelText="No, keep it"
        loading={isDeletingSet}
      />
    </>
  );
}
