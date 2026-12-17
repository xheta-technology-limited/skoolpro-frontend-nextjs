"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { cn } from "@/lib/utils";
import { SquareTickNull } from "@/components/icons";
import Text from "@/components/ui/text/text";
import { TickSquare } from "iconsax-reactjs";
import { XIcon } from "@phosphor-icons/react";

type Variant = "default" | "icon_left";

type Props = {
  name: string;
  label: string;
  id: string;
  subLabel?: string;
  disabled?: boolean;
  className?: string;
  variant?: Variant;
} & React.InputHTMLAttributes<HTMLInputElement>;

export default function CompactCheckbox({
  name,
  label,
  id,
  subLabel,
  disabled,
  checked: controlledChecked,
  onChange,
  className,
  variant = "default",
  ...props
}: Props) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext();

  const error = errors[name]?.message as string | undefined;
  const value = useWatch({ control, name });
  const isControlled = controlledChecked !== undefined;
  const checked = isControlled
    ? controlledChecked
    : Array.isArray(value)
    ? value.includes(props.value)
    : !!value;

  const isIconLeft = variant === "icon_left";

  const input = (
    <input
      type="checkbox"
      id={id}
      disabled={disabled}
      className={cn(
        "absolute inset-0 w-full h-full opacity-0 cursor-pointer",
        error && "border-red-500"
      )}
      {...(isControlled
        ? { checked: controlledChecked, onChange }
        : register(name))}
      {...props}
    />
  );

  const checkboxIcon = checked ? (
    <TickSquare
      variant="Bulk"
      size={24}
      aria-hidden="true"
      pointerEvents={"none"}
      className="text-primary"
    />
  ) : (
    <SquareTickNull className="text-[24px]" />
  );

  const iconLeftIcon = (
    <TickSquare
      variant={checked ? "Bold" : "Linear"}
      size={20}
      aria-hidden="true"
      pointerEvents={"none"}
      className={checked ? "text-primary-500" : "text-neutrals-300"}
    />
  );

  return (
    <>
      <label
        htmlFor={id}
        className={cn(
          isIconLeft
            ? "flex items-center gap-2"
            : "px-4 py-4.75 bg-white border border-grays-borders rounded-[8px] flex justify-between items-center",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          className
        )}
      >
        {isIconLeft ? (
          <>
            <span className="relative inline-flex items-center justify-center">
              {input}
              {iconLeftIcon}
            </span>
            <Text as="span" scale="caption" className="text-neutrals-800">
              {label}
            </Text>
            {subLabel && (
              <Text as="span" scale="caption" className="text-neutrals-800">
                {subLabel}
              </Text>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center">
              <span className="text-[0.875rem]">{label}</span>
              <span className="text-[0.75rem]">{subLabel}</span>
            </div>

            <div className="relative inline-flex items-center justify-center">
              {input}
              {checkboxIcon}
            </div>
          </>
        )}
      </label>
      {error && (
        <div className="flex">
          <XIcon size={16} color="#C03744" />{" "}
          <span className="ml-2 text-xs text-error-200">{error}</span>
        </div>
      )}
    </>
  );
}
