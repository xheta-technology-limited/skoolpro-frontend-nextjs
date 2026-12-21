import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PlanPanelProps = {
  /** Section number shown before the title, e.g. `1`. */
  number?: number;
  title: string;
  /** Muted line under the heading; the design keeps it short. */
  description?: string;
  children: ReactNode;
  className?: string;
};

/** One card on the new-lesson-plan screen: white, 16px radius, 24px padding. */
export default function PlanPanel({
  number,
  title,
  description,
  children,
  className,
}: PlanPanelProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-4 rounded-ml bg-white p-6",
        className
      )}
    >
      <h2 className="text-[14px] font-semibold text-neutrals-900">
        {number ? `${number} · ${title}` : title}
      </h2>
      {description && (
        <p className="-mt-2 text-[12px] text-neutrals-700">{description}</p>
      )}
      {children}
    </section>
  );
}
