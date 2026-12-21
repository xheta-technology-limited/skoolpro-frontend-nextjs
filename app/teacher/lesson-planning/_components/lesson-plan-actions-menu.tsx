"use client";

import { DocumentDownload, More, Trash } from "iconsax-reactjs";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {
  /** Used for the trigger's accessible name, e.g. the plan title. */
  label: string;
  /** Only draft and returned plans (owned by the caller) may be deleted. */
  canDelete?: boolean;
  /** Explains a disabled Delete item. */
  deleteDisabledReason?: string;
  exporting?: boolean;
  deleting?: boolean;
  onExport: () => void;
  onDelete: () => void;
};

/** Kebab menu for a lesson plan: export its PDF or delete it. */
export default function LessonPlanActionsMenu({
  label,
  canDelete = false,
  deleteDisabledReason,
  exporting = false,
  deleting = false,
  onExport,
  onDelete,
}: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`More actions for lesson plan ${label}`}
        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutrals-700 transition-colors hover:bg-primary-bg data-popup-open:bg-primary-bg"
      >
        <More size={18} variant="Linear" color="currentColor" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={4}
        className="z-50 w-40 min-w-0 rounded-xl border border-primary-100 bg-white py-1 shadow-lg ring-0"
      >
        <DropdownMenuItem
          disabled={exporting}
          onClick={onExport}
          className="flex w-full items-center gap-2 rounded-none px-4 py-2 text-[13px] text-neutrals-900 focus:bg-primary-bg focus:text-neutrals-900"
        >
          <DocumentDownload variant="Bulk" size={16} />
          {exporting ? "Exporting…" : "Export PDF"}
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!canDelete || deleting}
          title={!canDelete ? deleteDisabledReason : undefined}
          onClick={onDelete}
          className="flex w-full items-center gap-2 rounded-none px-4 py-2 text-[13px] text-error-200 focus:bg-primary-bg focus:text-error-200"
        >
          <Trash variant="Bulk" size={16} />
          {deleting ? "Deleting…" : "Delete"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
