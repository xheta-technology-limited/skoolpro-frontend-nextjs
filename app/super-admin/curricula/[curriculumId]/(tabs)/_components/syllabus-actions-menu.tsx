"use client";

import { More, Edit, Trash } from "iconsax-reactjs";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  /** Used for the trigger's accessible name, e.g. the syllabus title. */
  label: string;
  /** A syllabus with a published version can't be deleted. */
  canDelete?: boolean;
  onRename: () => void;
  onDelete: () => void;
}

/**
 * Kebab menu for a syllabus row: rename or delete it. Delete stays visible but
 * disabled once a version is published, so the rule is discoverable.
 */
export default function SyllabusActionsMenu({
  label,
  canDelete = false,
  onRename,
  onDelete,
}: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`More actions for ${label}`}
        className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutrals-700 transition-colors hover:bg-primary-bg data-popup-open:bg-primary-bg"
      >
        <More size={18} variant="Linear" color="currentColor" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={4}
        className="z-50 w-36 min-w-0 rounded-xl border border-primary-100 bg-white py-1 shadow-lg ring-0"
      >
        <DropdownMenuItem
          onClick={onRename}
          className="flex w-full items-center gap-2 rounded-none px-4 py-2 text-[13px] text-neutrals-900 focus:bg-primary-bg focus:text-neutrals-900"
        >
          <Edit variant="Bulk" size={16} />
          Rename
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
