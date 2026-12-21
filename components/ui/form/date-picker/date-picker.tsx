"use client";
import { Dispatch, SetStateAction, useState } from "react";
import { Calendar } from "../../calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../popover";
import { Input } from "../input";
import { Calendar as CalendarIcon, CloseCircle } from "iconsax-reactjs";
import { useFormContext, Controller } from "react-hook-form";
import { formatDateObjectToString } from "@/lib/utils/format-date";

type Props = {
  name: string;
  label?: string;
  isWarning?: boolean;
  maxYears?: number;
  disabled?: boolean;
  /** Shows a clear button when a date is set. */
  clearable?: boolean;
};

/**
 * Reads a date picked by the calendar. A date-only value is a calendar day, not
 * an instant, so it is built as local midnight; `new Date("YYYY-MM-DD")` would
 * be UTC midnight and display the previous day west of UTC.
 */
function parseDateValue(value: string): Date {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3])
    );
  }
  return new Date(value);
}

export default function DatePicker({
  name,
  label,
  isWarning,
  maxYears,
  disabled = false,
  clearable = false,
}: Props) {
  const { control } = useFormContext();
  const [open, setOpen] = useState(false);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const selectedDate = field.value
          ? parseDateValue(String(field.value))
          : undefined;

        return (
          <Input
            readOnly
            name={name}
            label={label}
            isWarning={isWarning}
            disabled={disabled}
            onClick={() => {
              if (!disabled) setOpen(true);
            }}
            value={formatDateObjectToString(selectedDate)}
            icon={
              <span className="flex items-center gap-2">
                {clearable && field.value && !disabled && (
                  <button
                    type="button"
                    aria-label="Clear date"
                    onClick={() => field.onChange("")}
                    className="flex cursor-pointer items-center text-neutrals-400 transition-colors hover:text-neutrals-700"
                  >
                    <CloseCircle variant="Bulk" size={20} />
                  </button>
                )}
                <CalendarContents
                  open={open}
                  setOpen={setOpen}
                  maxYears={maxYears}
                  disabled={disabled}
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (!date) return;
                    // Shift by the timezone offset so toISOString() keeps the same calendar day
                    const localISOString = new Date(
                      date.getTime() - date.getTimezoneOffset() * 60000
                    ).toISOString();
                    field.onChange(localISOString);
                  }}
                />
              </span>
            }
          />
        );
      }}
    />
  );
}

type CalendarProps = {
  onSelect: (e: Date | undefined) => void;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  selected?: Date;
  maxYears?: number;
  disabled?: boolean;
};
const CalendarContents = ({
  onSelect,
  open,
  setOpen,
  selected,
  maxYears,
  disabled = false,
}: CalendarProps) => {
  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (!disabled) setOpen(nextOpen);
      }}
    >
      <PopoverTrigger
        render={
          <button type="button" disabled={disabled}>
            <CalendarIcon size={24} variant="Bulk" />
          </button>
        }
      />
      <PopoverContent
        className="w-auto overflow-hidden p-0"
        align="end"
        alignOffset={-8}
        sideOffset={10}
      >
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          captionLayout="dropdown"
          endMonth={maxYears ? new Date(maxYears, 11, 1) : undefined}
          onSelect={(date) => {
            onSelect(date);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
};
