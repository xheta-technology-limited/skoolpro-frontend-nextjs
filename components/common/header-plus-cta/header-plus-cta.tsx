"use client";
import { Text } from "@/components/ui";
import Link from "next/link";
import { ReactNode } from "react";
import BackButton from "../back-button/back-button";
import { cn } from "@/lib/utils";

interface Props {
  header: string;
  children: ReactNode;
  hasBackButton?: boolean;
  backHref?: string;
  variant?: "md" | "sm";
  className?: string;
}
export default function HeaderPlusCTA({
  header,
  children,
  hasBackButton = false,
  backHref,
  variant = "md",
  className,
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

      <div className="flex gap-4">{children}</div>
    </div>
  );
}
