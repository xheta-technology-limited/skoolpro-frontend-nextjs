"use client";

import { Edit, More, Trash } from "iconsax-reactjs";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  /** Used for the trigger's accessible name, e.g. the standard's code. */
  label: string;
  /** Parents with children can't be deleted until those children are gone. */
  canDelete?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Kebab menu for a standard row: edit or delete it. Delete stays visible but
 * disabled for a parent, so the rule is discoverable rather than hidden.
 */
export default function StandardActionsMenu({
  label,
  canDelete = false,
  onEdit,
  onDelete,
}: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`More actions for standard ${label}`}
        className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutrals-700 transition-colors hover:bg-primary-bg data-popup-open:bg-primary-bg"
      >
        <More size={18} variant="Linear" color="currentColor" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={4}
        className="z-50 w-36 min-w-0 rounded-xl border border-primary-100 bg-white py-1 shadow-lg ring-0"
      >
        <DropdownMenuItem
          onClick={onEdit}
          className="flex w-full items-center gap-2 rounded-none px-4 py-2 text-[13px] text-neutrals-900 focus:bg-primary-bg focus:text-neutrals-900"
        >
          <Edit variant="Bulk" size={16} />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!canDelete}
          onClick={onDelete}
          className="flex w-full items-center gap-2 rounded-none px-4 py-2 text-[13px] text-[#D92D20] focus:bg-primary-bg focus:text-[#D92D20]"
        >
          <Trash variant="Bulk" size={16} />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
