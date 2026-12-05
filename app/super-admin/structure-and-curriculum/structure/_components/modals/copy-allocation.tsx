"use client";

import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { Select } from "@/components/ui/form";
import FormModal from "@/components/ui/form-modal";
import { useCopyAllocation } from "@/features/teacher-allocation/api/copy-allocation";
import { CopyAllocationResponse } from "@/features/teacher-allocation/types/api/copy-allocation-type";
import { useGetAcademicYears } from "@/features/academic-year/api/list-academic-years";
import { titleCase } from "@/lib/helpers";
import clsx from "clsx";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultToAcademicYearId?: string;
}

export default function CopyAllocation({
  open,
  onOpenChange,
  defaultToAcademicYearId,
}: Props) {
  const [fromOverride, setFromOverride] = useState("");
  const [toOverride, setToOverride] = useState("");
  const [result, setResult] = useState<CopyAllocationResponse | null>(null);

  const { data: academicYears, isPending: isYearsPending } =
    useGetAcademicYears();

  const { mutate: copyAllocation, isPending: isCopying } = useCopyAllocation();

  const years = useMemo(
    () =>
      [...(academicYears ?? [])].sort((a, b) =>
        a.starts_on.localeCompare(b.starts_on)
      ),
    [academicYears]
  );

  const yearOptions = useMemo(
    () => years.map((year) => ({ value: year.id, label: year.name })),
    [years]
  );

  const defaultToId = useMemo(() => {
    if (defaultToAcademicYearId) return defaultToAcademicYearId;
    const current = years.find((year) => year.status === "current");
    return current?.id ?? years[years.length - 1]?.id ?? "";
  }, [defaultToAcademicYearId, years]);

  const defaultFromId = useMemo(() => {
    const index = years.findIndex((year) => year.id === defaultToId);
    if (index > 0) return years[index - 1].id;
    return years.length > 1 ? years[0].id : "";
  }, [years, defaultToId]);

  const fromYearId = fromOverride || defaultFromId;
  const toYearId = toOverride || defaultToId;

  const resultRows = useMemo(() => {
    if (!result) return [];
    return [
      { label: titleCase("created"), value: result.created },
      {
        label: titleCase("demoted_to_assistant"),
        value: result.demoted_to_assistant,
      },
      ...Object.entries(result.skipped).map(([key, value]) => ({
        label: `Skipped · ${titleCase(key)}`,
        value,
      })),
    ];
  }, [result]);

  const reset = () => {
    setFromOverride("");
    setToOverride("");
    setResult(null);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const onCopy = () => {
    if (!fromYearId || !toYearId) {
      toast.error("Select both academic years");
      return;
    }
    if (fromYearId === toYearId) {
      toast.error("From and To years must be different");
      return;
    }
    copyAllocation(
      {
        from_academic_year_id: fromYearId,
        to_academic_year_id: toYearId,
      },
      {
        onSuccess: (data) => {
          setResult(data);
          toast.success("Allocation copied");
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Copy Allocation from Last Year"
    >
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Text
              scale={"caption"}
              weight={"accent"}
              className="text-neutrals-700"
            >
              From
            </Text>
            <Select
              name="from_academic_year_id"
              value={fromYearId}
              onChange={setFromOverride}
              options={yearOptions}
              disabled={!!result}
              isLoading={isYearsPending}
              isLoadingText="Loading years"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Text
              scale={"caption"}
              weight={"accent"}
              className="text-neutrals-700"
            >
              To
            </Text>
            <Select
              name="to_academic_year_id"
              value={toYearId}
              onChange={setToOverride}
              options={yearOptions}
              disabled={!!result}
              isLoading={isYearsPending}
              isLoadingText="Loading years"
            />
          </div>
        </div>

        {result && (
          <div className="flex flex-col gap-3">
            <Text
              scale={"content"}
              weight={"accent"}
              className="text-neutrals-700"
            >
              Result
            </Text>

            <div className="flex flex-col overflow-hidden rounded-[12px] border border-grays-borders">
              {resultRows.map((row, index) => (
                <div
                  key={row.label}
                  className={clsx(
                    "flex items-center justify-between px-4 py-3",
                    index < resultRows.length - 1 &&
                      "border-b border-grays-borders"
                  )}
                >
                  <Text scale={"caption"} className="text-neutrals-800">
                    {row.label}
                  </Text>
                  <Text
                    scale={"caption"}
                    weight={"accent"}
                    className="text-neutrals-900"
                  >
                    {row.value}
                  </Text>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-6 *:flex-1">
          {result ? (
            <Button onClick={() => handleOpenChange(false)}>Close</Button>
          ) : (
            <>
              <Button
                variant="secondary"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button onClick={onCopy} loading={isCopying}>
                Copy
              </Button>
            </>
          )}
        </div>
      </div>
    </FormModal>
  );
}
