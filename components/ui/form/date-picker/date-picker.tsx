"use client";
import { Dispatch, SetStateAction, useState } from "react";
import { Calendar } from "../../calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../popover";
import { Input } from "../input";
import { Calendar as CalendarIcon } from "iconsax-reactjs";
import { useFormContext, Controller } from "react-hook-form";
import { formatDateObjectToString } from "@/lib/utils/format-date";

type Props = {
  name: string;
  label?: string;
  isWarning?: boolean;
  maxYears?: number;
  disabled?: boolean;
};

export default function DatePicker({
  name,
  label,
  isWarning,
  maxYears,
  disabled = false,
}: Props) {
  const { control } = useFormContext();
  const [open, setOpen] = useState(false);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Input
          readOnly
          name={name}
          label={label}
          isWarning={isWarning}
          disabled={disabled}
          onClick={() => {
            if (!disabled) setOpen(true);
          }}
          value={
            field.value ? formatDateObjectToString(new Date(field.value)) : ""
          }
          icon={
            <CalendarContents
              open={open}
              setOpen={setOpen}
              maxYears={maxYears}
              disabled={disabled}
              selected={field.value ? new Date(field.value) : undefined}
              onSelect={(date) => {
                if (!date) return;
                // Shift by the timezone offset so toISOString() keeps the same calendar day
                const localISOString = new Date(
                  date.getTime() - date.getTimezoneOffset() * 60000
                ).toISOString();
                field.onChange(localISOString);
              }}
            />
          }
        />
      )}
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
