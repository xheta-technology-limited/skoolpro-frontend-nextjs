"use client";

import { Edit, More, Trash } from "iconsax-reactjs";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  /** Used for the trigger's accessible name, e.g. the topic title. */
  label: string;
  disabled?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Kebab menu for a topic row: edit or delete it. Built on the shared menu
 * primitive so arrow keys, Escape and focus restoration come for free.
 */
export default function TopicActionsMenu({
  label,
  disabled = false,
  onEdit,
  onDelete,
}: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        aria-label={`More actions for ${label}`}
        className={`flex size-5 items-center justify-center rounded-full transition-colors ${
          disabled
            ? "cursor-not-allowed text-neutrals-400 opacity-40"
            : "cursor-pointer text-neutrals-700 hover:bg-primary-bg data-popup-open:bg-primary-bg"
        }`}
      >
        <More size={20} variant="Linear" color="currentColor" />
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
