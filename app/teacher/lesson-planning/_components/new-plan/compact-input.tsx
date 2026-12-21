"use client";

import type React from "react";
import { get, useFormContext, type FieldError } from "react-hook-form";
import clsx from "clsx";

type CompactInputProps = {
  name: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

/**
 * A plain, short input for dense rows (the activity list). Unlike the shared
 * floating-label Input, it has no label of its own; the row supplies context.
 */
export default function CompactInput({
  name,
  className,
  ...props
}: CompactInputProps) {
  const { register, formState } = useFormContext();
  const error = (get(formState.errors, name) as FieldError | undefined)
    ?.message;

  return (
    <div className={clsx("flex flex-col", className)}>
      <input
        {...register(name)}
        {...props}
        id={`compact_input_${name}`}
        aria-invalid={error ? true : undefined}
        className={clsx(
          "w-full rounded-[8px] border bg-white px-3 py-2.5 text-[13px] leading-[1.3] text-neutrals-900 placeholder:text-neutrals-300 focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F6F3FDCC]",
          error
            ? "border-error-100 focus:border-error-200"
            : "border-primary-100 focus:border-primary-500"
        )}
      />
      {error && (
        <p className="mt-1 text-[12px] leading-[1.3] text-error-200">
          {error}
        </p>
      )}
    </div>
  );
}
