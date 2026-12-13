"use client";

import { usePathname } from "next/navigation";

import { useProgressRouter } from "@/features/page-loader";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Curricula", href: "/super-admin/curricula" },
  { label: "Standard", href: "/super-admin/curricula/standard" },
];

/** Full-width pill switcher between the two Curricula routes. */
export default function CurriculaTabs() {
  const pathname = usePathname();
  const router = useProgressRouter();

  return (
    <div className="flex gap-2 rounded-lg border-2 border-[#F0EBFB] p-2">
      {TABS.map((tab) => {
        const isActive =
          tab.href === "/super-admin/curricula"
            ? pathname === tab.href
            : pathname.startsWith(tab.href);

        return (
          <button
            key={tab.href}
            type="button"
            onClick={() => {
              // Already there: don't drop the current query string.
              if (!isActive) router.push(tab.href);
            }}
            className={cn(
              "flex-1 rounded-[24px] px-4 py-2 text-center text-[0.875rem] transition-colors",
              isActive
                ? "bg-primary text-white"
                : "bg-transparent text-neutrals-700"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
