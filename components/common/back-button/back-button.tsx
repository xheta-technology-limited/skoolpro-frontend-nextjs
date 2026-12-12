"use client";

import { useProgressRouter } from "@/features/page-loader";
import { ArrowLeft } from "iconsax-reactjs";
import { Text } from "@/components/ui";

interface Props {
  label: string;
  url: string;
  variant?: "sm" | "md";
  /** Renders just a small square arrow button; the label is used as its name. */
  iconOnly?: boolean;
}
export default function BackButton({
  label,
  url,
  variant = "md",
  iconOnly = false,
}: Props) {
  const router = useProgressRouter();

  if (iconOnly) {
    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => router.replace(url)}
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-primary-bg text-neutrals-900 transition-colors hover:bg-primary-100"
      >
        <ArrowLeft variant="Bulk" size={18} />
      </button>
    );
  }

  return (
    <button
      onClick={() => router.replace(url)}
      className="flex gap-3 cursor-pointer items-center"
    >
      <ArrowLeft variant="Bulk" size={24} />
      <Text
        weight={"accent"}
        scale={variant === "md" ? "feature" : "highlight"}
        className="text-neutrals-900"
      >
        {label}
      </Text>
    </button>
  );
}
