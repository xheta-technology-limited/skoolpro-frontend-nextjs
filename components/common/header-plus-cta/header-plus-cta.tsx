"use client";
import { Text } from "@/components/ui";
import Link from "next/link";
import { ReactNode } from "react";
import BackButton from "../back-button/back-button";
import { cn } from "@/lib/utils";

interface Props {
  header: string;
  children?: ReactNode;
  hasBackButton?: boolean;
  backHref?: string;
  variant?: "md" | "sm";
  className?: string;
  /** Extra classes for the action row; use it to widen the default gap. */
  actionsClassName?: string;
}
export default function HeaderPlusCTA({
  header,
  children,
  hasBackButton = false,
  backHref,
  variant = "md",
  className,
  actionsClassName,
}: Props) {
  return (
    <div className={cn(["flex items-center justify-between", className])}>
      {hasBackButton ? (
        <BackButton url={backHref || ""} label="header" variant={variant} />
      ) : (
        <Text
          weight={"accent"}
          scale={variant === "md" ? "feature" : "highlight"}
          className="text-neutrals-900"
        >
          {header}
        </Text>
      )}

      <div className={cn("flex gap-4", actionsClassName)}>{children}</div>
    </div>
  );
}
