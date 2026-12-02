"use client";
import { MiniSelector } from "@/components/common";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { useGetCurrentAcademicYear } from "@/features/academic-year/api/get-current-academic-year";
import { useListClassSections } from "@/features/academic-year/api/list-class-sections";
import { useGetAcademicYears } from "@/features/academic-year/api/list-academic-years";
import { useListLevels } from "@/features/academic-year/api/list-levels";
import { useListStaff } from "@/features/user-management/staff-management/api/list-staff";
import { createSelectOptions } from "@/lib/helpers";
import { AddSquare } from "iconsax-reactjs";
import { useMemo, useState } from "react";
import AllocateTeacher from "../modals/allocate-teacher";
import CopyAllocation from "../modals/copy-allocation";
import ClassView from "./class";
import List from "./list";

const statusOptions = [
  { value: "all", label: "Status(All)" },
  { value: "1", label: "Active only" },
  { value: "0", label: "Inactive only" },
];

export default function TeacherAllocation() {
  const [viewState, setViewState] = useState<"class" | "list">("class");
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);

  const [yearOverride, setYearOverride] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [classes, setClasses] = useState<string | null>(null);
  const [teachers, setTeachers] = useState<string | null>(null);
  const [isActive, setActive] = useState<1 | 0 | null>(null);

  const { data: currentYear } = useGetCurrentAcademicYear({
    refetchOnWindowFocus: false,
  });
  const { data: academicYearsData, isPending: isYearsPending } =
    useGetAcademicYears();
  const { data: classSectionsData, isPending: isClassSectionsPending } =
    useListClassSections({ refetchOnWindowFocus: false });
  const { data: staffData, isPending: isStaffPending } = useListStaff(
    { per_page: 100 },
    { refetchOnWindowFocus: false }
  );
  const { data: levelData, isPending: isLevelsPending } = useListLevels({
    refetchOnWindowFocus: false,
  });
  const year = yearOverride ?? currentYear?.id ?? null;

  const yearOptions = useMemo(() => {
    const options = createSelectOptions(academicYearsData, "id", "name") ?? [];
    if (!currentYear) return options;
    const current = {
      value: currentYear.id,
      label: `${currentYear.name} (Current)`,
    };
    return [
      current,
      ...options.filter((option) => option.value !== current.value),
    ];
  }, [academicYearsData, currentYear]);

  const levelOptions = useMemo(
    () => [
      { value: "none", label: "Select level" },
      ...(createSelectOptions(levelData, "id", "name") ?? []),
    ],
    [levelData]
  );

  const classOptions = useMemo(
    () => [
      { value: "all", label: "All classes" },
      ...(createSelectOptions(classSectionsData, "id", "name") ?? []),
    ],
    [classSectionsData]
  );

  const teacherOptions = useMemo(
    () => [
      { value: "all", label: "All teachers" },
      ...(createSelectOptions(staffData?.data, "id", "full_name") ?? []),
    ],
    [staffData]
  );

  return (
    <div>
      <AllocateTeacher
        open={allocateOpen}
        onOpenChange={setAllocateOpen}
        defaultAcademicYearId={year ?? undefined}
      />
      <CopyAllocation
        open={copyOpen}
        onOpenChange={setCopyOpen}
        defaultToAcademicYearId={year ?? undefined}
      />
      <div className="w-full mb-4 flex flex-wrap gap-2 justify-between items-center">
        <div className="flex flex-col gap-1 text-left max-w-146.5">
          <div className="flex gap-2 items-center">
            <Text className="text-neutrals-700" scale={"highlight"}>
              TEACHING ALLOCATION {` ${currentYear?.name || ""}`}
            </Text>
          </div>
        </div>

        <div className="flex gap-6 items-center">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setCopyOpen(true)}
          >
            Copy from last year
          </Button>

          <Button
            onClick={() => setAllocateOpen(true)}
            leftIcon={
              <AddSquare variant="Bulk" size={16} className="text-primary" />
            }
            variant="secondary"
            className="px-6 whitespace-nowrap"
            size="sm"
          >
            Allocate teacher
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row w-full mb-4 justify-between items-center">
        <div className="flex gap-3 items-center w-full overflow-auto">
          <MiniSelector
            label="Academic year"
            items={yearOptions}
            value={year ?? ""}
            disabled={isYearsPending}
            onValueChange={(value) =>
              setYearOverride(value ? String(value) : null)
            }
          />
          {viewState === "class" && (
            <MiniSelector
              label="Education level"
              items={levelOptions}
              value={level ?? "none"}
              disabled={isLevelsPending}
              onValueChange={(value) =>
                setLevel(value === "none" || !value ? null : String(value))
              }
            />
          )}
          {viewState === "list" && (
            <>
              <MiniSelector
                label="Class section"
                items={classOptions}
                value={classes ?? "all"}
                disabled={isClassSectionsPending}
                onValueChange={(value) =>
                  setClasses(value === "all" || !value ? null : String(value))
                }
              />
              <MiniSelector
                label="Teacher"
                items={teacherOptions}
                value={teachers ?? "all"}
                disabled={isStaffPending}
                onValueChange={(value) =>
                  setTeachers(value === "all" || !value ? null : String(value))
                }
              />
              <MiniSelector
                label="Status"
                items={statusOptions}
                value={isActive === null ? "all" : String(isActive)}
                onValueChange={(value) =>
                  setActive(
                    value === "all" || !value ? null : (Number(value) as 0 | 1)
                  )
                }
              />
            </>
          )}
        </div>

        <div className="flex gap-2 mt-2 lg:mt-0 self-start lg:self-auto">
          <button
            onClick={() => setViewState("class")}
            style={{
              backgroundColor:
                viewState === "class"
                  ? "var(--color-primary-900)"
                  : "transparent",
            }}
            className="px-6 py-2 rounded-sm"
          >
            <Text
              scale={"caption"}
              style={{
                color:
                  viewState === "class" ? "white" : "var(--color-neutrals-700)",
              }}
            >
              Class
            </Text>
          </button>

          <button
            onClick={() => setViewState("list")}
            style={{
              backgroundColor:
                viewState === "list"
                  ? "var(--color-primary-900)"
                  : "transparent",
            }}
            className="px-6 py-2 rounded-sm"
          >
            <Text
              scale={"caption"}
              style={{
                color:
                  viewState === "list" ? "white" : "var(--color-neutrals-700)",
              }}
            >
              List
            </Text>
          </button>
        </div>
      </div>

      {viewState === "class" ? (
        level ? (
          <ClassView
            academicYearId={year ?? undefined}
            educationLevelId={level}
          />
        ) : (
          <div className="rounded-ml bg-primary-bg p-6 border border-primary-100">
            <Text scale={"caption"} className="text-neutrals-800">
              Select a level.
            </Text>
          </div>
        )
      ) : (
        <List
          params={{
            yearId: year ?? undefined,
            classes: classes ?? undefined,
            teacher: teachers ?? undefined,
            isActive: isActive ?? undefined,
          }}
        />
      )}
    </div>
  );
}
