"use client";

import { useState } from "react";
import { AddSquare } from "iconsax-reactjs";
import { toast } from "sonner";

import { DeleteModal } from "@/components/common";
import {
  RecordTableEmpty,
  RecordTableFrame,
  RecordTableHeader,
  RecordTableRow,
} from "@/components/common/record-table-section/record-table-frame";
import { Button } from "@/components/ui/custom-button";
import type {
  Curriculum,
  CurriculumScope,
} from "@/features/curricula/types/api/curriculum";
import { useDeleteScope } from "@/features/curricula/api/delete-scope";
import { useListScopes } from "@/features/curricula/api/list-scopes";
import { useSetScopePrimary } from "@/features/curricula/api/set-scope-primary";
import { useUnsetScopePrimary } from "@/features/curricula/api/unset-scope-primary";

import AddScopeModal from "./modals/add-scope-modal";

const COLUMNS = ["Stage", "Level", "Primary", "Action"];

/** Stage / Level / Primary / a fixed track for the two row actions. */
const GRID_TEMPLATE = "minmax(0,1fr) minmax(0,1fr) minmax(0,1.3fr) 210px";

/** Scope tab: the stages/levels this curriculum is attached to. */
export default function ScopeTab({ curriculum }: { curriculum: Curriculum }) {
  const [addOpen, setAddOpen] = useState(false);
  const [scopeToRemove, setScopeToRemove] =
    useState<CurriculumScope | null>(null);
  // Primary toggles tracked per row: a shared mutation's `variables` only
  // remembers the latest call, so overlapping rows would unlock early.
  const [pendingPrimaryIds, setPendingPrimaryIds] = useState<Set<string>>(
    new Set()
  );

  const setPrimary = useSetScopePrimary();
  const unsetPrimary = useUnsetScopePrimary();
  const { mutate: removeScope, isPending: isRemoving } = useDeleteScope();

  const readOnly = curriculum.is_archived;

  // Seed from the detail payload so the table paints immediately, then let the
  // dedicated scopes endpoint keep it fresh.
  const { data: scopes = [] } = useListScopes(curriculum.id, {
    initialData: curriculum.scopes,
  });

  /** Only the row whose mutation is in flight should lock. */
  function isPrimaryPending(scope: CurriculumScope) {
    return pendingPrimaryIds.has(scope.id);
  }

  function handlePrimaryToggle(scope: CurriculumScope) {
    if (pendingPrimaryIds.has(scope.id)) return;

    const variables = { scopeId: scope.id, curriculumId: curriculum.id };
    const wasPrimary = scope.is_primary;
    const mutation = wasPrimary ? unsetPrimary : setPrimary;

    setPendingPrimaryIds((current) => new Set(current).add(scope.id));
    mutation.mutate(variables, {
      onSuccess: () => {
        toast.success(
          wasPrimary ? "Primary scope cleared." : "Primary scope set."
        );
      },
      onSettled: () => {
        setPendingPrimaryIds((current) => {
          const next = new Set(current);
          next.delete(scope.id);
          return next;
        });
      },
    });
  }

  function confirmRemove() {
    const scope = scopeToRemove;
    if (!scope) return;

    removeScope(
      { scopeId: scope.id, curriculumId: curriculum.id },
      {
        onSuccess: () => {
          toast.success("Scope removed.");
          // Only clear this confirmation; a newer one may be open by now.
          setScopeToRemove((current) =>
            current?.id === scope.id ? null : current
          );
        },
      }
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <p className="text-[0.875rem] text-neutrals-700">
          Which stages (and optionally single levels) this curriculum applies to.
        </p>

        <Button
          type="button"
          leftIcon={<AddSquare variant="Bulk" size={20} />}
          disabled={readOnly}
          onClick={() => setAddOpen(true)}
        >
          Add scope
        </Button>
      </div>

      <RecordTableFrame className="mt-6">
        <RecordTableHeader columns={COLUMNS} gridTemplate={GRID_TEMPLATE} />

        {scopes.length === 0 ? (
          <RecordTableEmpty className="justify-center py-10">
            <span className="text-[0.875rem] text-neutrals-700">
              This curriculum isn&apos;t attached to any stage yet.
            </span>
          </RecordTableEmpty>
        ) : (
          scopes.map((scope, index) => (
            <RecordTableRow
              key={scope.id}
              gridTemplate={GRID_TEMPLATE}
              isLast={index === scopes.length - 1}
            >
              <div className="min-w-0 truncate pr-2 text-[13px] font-medium text-neutrals-900">
                {scope.education_stage.name}
              </div>
              <div className="min-w-0 truncate pr-2 text-[13px] text-neutrals-700">
                {scope.education_level?.name ?? "Whole stage"}
              </div>
              <div className="min-w-0 pr-2">
                {scope.is_primary ? (
                  <span className="flex items-center gap-1.5 text-[13px] text-success-200">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-success-200"
                    />
                    {scope.education_level
                      ? "Primary for this level"
                      : "Primary for this stage"}
                  </span>
                ) : (
                  <span className="text-[13px] text-neutrals-500">
                    Not primary
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={readOnly || isPrimaryPending(scope)}
                  onClick={() => handlePrimaryToggle(scope)}
                  className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-[#F0EBFB] px-2 py-1 text-[0.75rem] text-neutrals-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {scope.is_primary ? "Unset primary" : "Set primary"}
                </button>
                <button
                  type="button"
                  disabled={readOnly}
                  onClick={() => setScopeToRemove(scope)}
                  className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-error-200 px-2 py-1 text-[0.75rem] text-error-200 hover:bg-error-200/5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </RecordTableRow>
          ))
        )}
      </RecordTableFrame>

      <AddScopeModal
        curriculumId={curriculum.id}
        open={addOpen}
        onOpenChange={setAddOpen}
      />

      <DeleteModal
        open={Boolean(scopeToRemove)}
        onOpenChange={(open) => {
          if (!open) setScopeToRemove(null);
        }}
        onConfirm={confirmRemove}
        title="Remove this scope?"
        description={
          scopeToRemove
            ? `This curriculum will no longer apply to ${
                scopeToRemove.education_stage.name
              }${
                scopeToRemove.education_level
                  ? ` — ${scopeToRemove.education_level.name}`
                  : ""
              }. This cannot be undone.`
            : ""
        }
        confirmText="Yes, remove"
        cancelText="No, keep it"
        loading={isRemoving}
      />
    </>
  );
}
