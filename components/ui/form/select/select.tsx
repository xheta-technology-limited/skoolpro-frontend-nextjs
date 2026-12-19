"use client";
import { useFormContext, Controller, get, FieldError } from "react-hook-form";
import { XIcon } from "@phosphor-icons/react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { ArrowSquareDown, Lock } from "iconsax-reactjs";
import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { Spinner } from "@/components/animations";

export type SelectOption = {
  label: string;
  value: string;
};

export type SelectProps = {
  name: string;
  value?: string;
  label?: string;
  options: SelectOption[];
  searchable?: boolean;
  placeholder?: string;
  disabled?: boolean;
  isSuccess?: boolean;
  isLoading?: boolean;
  isLoadingText?: string;
  isWarning?: boolean;
  icon?: React.ReactNode;
  info?: string;
  /** Shows a lock beside the label for a fixed field. */
  locked?: boolean;
  onChange?: (value: string) => void;
  /** `compact` renders a small outlined pill instead of the tall filled field. */
  variant?: "default" | "compact";
};

const Select = ({
  name,
  value,
  label,
  options,
  searchable = false,
  placeholder,
  disabled,
  isLoading,
  isLoadingText = "Loading",
  icon,
  info,
  locked = false,
  onChange,
  variant = "default",
}: SelectProps) => {
  const isControlled = value !== undefined;
  const formContext = useFormContext();

  const error = (get(formContext?.formState?.errors, name) as FieldError | undefined)?.message;
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const innerProps = {
    name,
    options,
    searchable,
    placeholder,
    disabled,
    isLoading,
    isLoadingText,
    icon,
    info,
    locked,
    label,
    error,
    variant,
    isOpen,
    setIsOpen,
    searchTerm,
    setSearchTerm,
    highlightIndex,
    setHighlightIndex,
    containerRef,
    inputRef,
  };

  if (isControlled || !formContext?.control) {
    return (
      <SelectInner {...innerProps} value={value} onValueChange={onChange} />
    );
  }

  return (
    <Controller
      name={name}
      control={formContext.control}
      render={({ field }) => (
        <SelectInner
          {...innerProps}
          value={field.value}
          onValueChange={field.onChange}
        />
      )}
    />
  );
};

type SelectInnerProps = SelectProps & {
  error?: string;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  highlightIndex: number;
  setHighlightIndex: React.Dispatch<React.SetStateAction<number>>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onValueChange?: (value: string) => void;
};

const SelectInner = ({
  name,
  label,
  options,
  searchable = false,
  placeholder,
  disabled,
  isLoading,
  isLoadingText = "Loading",
  icon,
  info,
  locked,
  error,
  variant = "default",
  isOpen,
  setIsOpen,
  searchTerm,
  setSearchTerm,
  highlightIndex,
  setHighlightIndex,
  containerRef,
  inputRef,
  value,
  onValueChange,
}: SelectInnerProps) => {
  const isCompact = variant === "compact";
  const selectedOption = options.find((o) => o.value === value);

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchTerm) return options;
    return options.filter((o) =>
      o.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, options]);

  const isFloating =
    isOpen || Boolean(selectedOption) || (searchable && searchTerm.length > 0);

  const isDisabled = disabled || isLoading;
  const isLocked = Boolean(locked);

  const openList = () => {
    if (isDisabled) return;
    setIsOpen(true);
    setHighlightIndex(0);
    if (searchable) {
      setSearchTerm("");
      requestAnimationFrame(() => inputRef.current?.select());
    }
  };

  const selectOption = (option: SelectOption) => {
    onValueChange?.(option.value);
    setSearchTerm("");
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isDisabled) return;

    if (!isOpen && (e.key === "ArrowDown" || e.key === "Enter")) {
      e.preventDefault();
      openList();
      return;
    }

    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) =>
        Math.min(prev + 1, filteredOptions.length - 1)
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const option = filteredOptions[highlightIndex];
      if (option) selectOption(option);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setSearchTerm("");
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {searchable ? (
        <input
          id="floating_select"
          ref={inputRef}
          value={isOpen ? searchTerm : selectedOption?.label ?? ""}
          // Compact hides the floating label, so name the field explicitly.
          aria-label={isCompact ? label ?? placeholder : undefined}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setHighlightIndex(0);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={openList}
          onKeyDown={handleKeyDown}
          disabled={isDisabled}
          placeholder=" "
          className={clsx(
            icon && "pr-13.75",
            "pr-13.75",
            "w-full h-[3.18rem] mb-2 peer rounded-ml bg-[#F5F5FF] px-ml text-[0.875rem] md:text-[1rem] focus:bg-transparent focus:outline-primary-500 focus:outline-1 disabled:bg-[#F6F3FDCC] disabled:cursor-not-allowed cursor-pointer",
            error && "bg-[#FBD6D45C]"
          )}
        />
      ) : (
        <button
          type="button"
          disabled={isDisabled}
          // Compact has no visible label element.
          aria-label={isCompact ? label ?? placeholder : undefined}
          onClick={() => (isOpen ? setIsOpen(false) : openList())}
          onKeyDown={handleKeyDown}
          className={clsx(
            isCompact
              ? "w-full h-9 truncate rounded-full border border-neutrals-200 bg-white pr-9 pl-4 text-left text-[0.8125rem] text-neutrals-900 focus:outline-primary-500 focus:outline-1 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              : "pr-13.75 w-full h-[3.18rem] mb-2 peer rounded-ml bg-[#F5F5FF] px-ml text-left text-[0.875rem] md:text-[1rem] focus:bg-transparent disabled:bg-[#F6F3FDCC] disabled:cursor-not-allowed cursor-pointer",
            error && "bg-[#FBD6D45C]",
            isOpen && "outline-primary-500 outline-1"
          )}
        >
          {selectedOption?.label ?? (isCompact ? placeholder : null)}
        </button>
      )}

      {!isCompact && (
        <label
          htmlFor="floating_select"
          className={clsx(
            "absolute transition-all pointer-events-none",
            isFloating
              ? "top-0 text-[0.75rem]"
              : "top-4 text-[0.875rem] md:text-[1rem]",
            "left-ml",
            isLocked
              ? "font-medium text-neutrals-700"
              : isDisabled
                ? "text-neutrals-100"
                : "text-neutral-400"
          )}
        >
          <span className="inline-flex items-center gap-1">
            {label}
            {isLocked && label && (
              <Lock variant="Bulk" size={12} aria-hidden="true" />
            )}
          </span>
        </label>
      )}

      {!isCompact && !selectedOption && !isFloating && placeholder && (
        <span className="absolute left-ml top-4 text-[0.875rem] md:text-[1rem] text-neutral-300 pointer-events-none">
          {placeholder}
        </span>
      )}

      {icon && (
        <div className="absolute right-13.75 top-[0.843rem]">{icon}</div>
      )}

      <button
        type="button"
        tabIndex={-1}
        disabled={isDisabled}
        onClick={() => (isOpen ? setIsOpen(false) : openList())}
        className={clsx(
          "absolute disabled:text-neutrals-100",
          isCompact
            ? // h-9 trigger: fixed offset keeps the arrow centred even when
              // info/error/loading render below it.
              "right-3 top-[1.125rem] -translate-y-1/2"
            : "right-5 top-[0.843rem]"
        )}
      >
        <ArrowSquareDown
          size={isCompact ? 16 : 24}
          variant="Bulk"
          className={clsx(
            "text-neutrals-400 transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <ul className="absolute flex flex-col gap-4 z-10 mt-1 w-full max-h-60 overflow-auto rounded-ml bg-[#F5F5FF] shadow-lg p-2">
          {filteredOptions.length === 0 && (
            <li className="px-ml py-2 text-[0.875rem] text-neutrals-1000">
              No options found
            </li>
          )}
          {filteredOptions.map((option, index) => (
            <li
              key={option.value}
              onMouseEnter={() => setHighlightIndex(index)}
              className={clsx(
                "rounded-[8px] border border-[#F0EBFB] py-2 px-4",
                index === highlightIndex ? "bg-[#F5F5FF]" : "bg-white"
              )}
            >
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectOption(option)}
                className={clsx(
                  "w-full text-neutrals-1000 text-left px-ml py-2 text-[0.875rem] md:text-[1rem] cursor-pointer",
                  option.value === value && "font-medium"
                )}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <div className="flex">
          <XIcon size={16} color="#C03744" />{" "}
          <span className="ml-2 text-xs text-[#C03744]">{error}</span>
        </div>
      )}

      {isLoading && (
        <div className="flex gap-1">
          <Spinner size={16} color={"#9f9c9c"} />
          <span className="text-xs text-neutrals-400">{isLoadingText}</span>
        </div>
      )}

      {info && (
        <div className="flex">
          <span className="text-xs text-neutrals-400">{info}</span>
        </div>
      )}
    </div>
  );
};

export default Select;
