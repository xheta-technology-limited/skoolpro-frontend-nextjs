"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useProgressRouter } from "@/features/page-loader";

export interface TabItem {
  label: string;
  href: string;
  // Optional number badge shown after the label. Tabs without it render
  // exactly as before.
  count?: number;
}

interface TabsNavProps {
  tabs: TabItem[];
  className?: string;
  hasQueryParams?: boolean;
  /**
   * Controlled mode: the `href` of the active tab. Pair it with `onSelect` for
   * tabs that switch local state instead of a route.
   */
  activeHref?: string;
  /** Controlled mode: called with the tab's `href` instead of navigating. */
  onSelect?: (href: string) => void;
}

/** The tab strip itself; holds no router hooks so it can prerender. */
function TabsList({
  tabs,
  className,
  isActive,
  onSelect,
}: {
  tabs: TabItem[];
  className?: string;
  isActive: (href: string) => boolean;
  onSelect: (href: string) => void;
}) {
  return (
    <div className={cn("flex h-10.25 gap-2", className)}>
      {tabs.map((tab) => {
        const active = isActive(tab.href);
        return (
          <button
            key={tab.href}
            onClick={() => onSelect(tab.href)}
            className={cn(
              "flex h-10.25 items-center gap-1.5 rounded-tl-[8px] rounded-tr-ml bg-white px-4 py-3 text-sm font-medium",
              active
                ? "border-b-2 border-secondary text-primary shadow-[0px_1px_24px_8px_#14141414]"
                : "text-neutrals-500"
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "flex h-[18px] min-w-[18px] items-center justify-center rounded-[6px] px-1 text-[11px] font-medium leading-none text-neutrals-700",
                  active ? "bg-[#D5D5FA]" : "bg-[#F5F5FF]"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Route-driven tabs: the active tab follows the current pathname. */
function RouteTabsNav({
  tabs,
  className,
  hasQueryParams,
}: Omit<TabsNavProps, "activeHref" | "onSelect">) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const fullRoute = searchParams.size
    ? `${pathname}?${searchParams.toString()}`
    : pathname;
  const router = useProgressRouter();

  return (
    <TabsList
      tabs={tabs}
      className={className}
      isActive={(href) =>
        hasQueryParams ? fullRoute.includes(href) : pathname.startsWith(href)
      }
      onSelect={(href) => router.push(href)}
    />
  );
}

export default function TabsNav({
  tabs,
  className,
  hasQueryParams,
  activeHref,
  onSelect,
}: TabsNavProps) {
  if (onSelect && activeHref !== undefined) {
    return (
      <TabsList
        tabs={tabs}
        className={className}
        isActive={(href) => href === activeHref}
        onSelect={onSelect}
      />
    );
  }

  return (
    <RouteTabsNav
      tabs={tabs}
      className={className}
      hasQueryParams={hasQueryParams}
    />
  );
}
