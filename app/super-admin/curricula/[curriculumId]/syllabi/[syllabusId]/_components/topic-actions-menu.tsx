"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { Edit, More, Trash } from "iconsax-reactjs";

interface Props {
  /** Used for the trigger's accessible name, e.g. the topic title. */
  label: string;
  disabled?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

type MenuPosition = { top?: number; bottom?: number; right: number };

const MENU_HEIGHT = 88; // two items plus the panel padding
const GAP = 4;

/** Kebab menu for a topic row: edit or delete it. */
export default function TopicActionsMenu({
  label,
  disabled = false,
  onEdit,
  onDelete,
}: Props) {
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isOpen = position !== null;

  useEffect(() => {
    if (!isOpen) return;

    const close = () => setPosition(null);

    function handleClickOutside(event: Event) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        close();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [isOpen]);

  function handleToggleMenu(event: ReactMouseEvent<HTMLButtonElement>) {
    if (isOpen) {
      setPosition(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const right = window.innerWidth - rect.right;

    // Flip above the trigger when there isn't room below it.
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openAbove = spaceBelow < MENU_HEIGHT + GAP && spaceAbove > spaceBelow;

    setPosition(
      openAbove
        ? { bottom: window.innerHeight - rect.top + GAP, right }
        : { top: rect.bottom + GAP, right }
    );
  }

  return (
    <div ref={wrapperRef}>
      <button
        type="button"
        onClick={handleToggleMenu}
        disabled={disabled}
        aria-label={`More actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={`flex size-5 items-center justify-center rounded-full transition-colors ${
          disabled
            ? "cursor-not-allowed text-neutrals-400 opacity-40"
            : "cursor-pointer text-neutrals-700 hover:bg-primary-bg"
        }`}
      >
        <More size={20} variant="Linear" color="currentColor" />
      </button>

      {position && (
        <div
          role="menu"
          style={{
            top: position.top,
            bottom: position.bottom,
            right: position.right,
          }}
          className="fixed z-50 w-36 overflow-hidden rounded-xl border border-primary-100 bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setPosition(null);
              onEdit();
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-[13px] text-neutrals-900 hover:bg-primary-bg"
          >
            <Edit variant="Bulk" size={16} />
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setPosition(null);
              onDelete();
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-[13px] text-[#D92D20] hover:bg-primary-bg"
          >
            <Trash variant="Bulk" size={16} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
