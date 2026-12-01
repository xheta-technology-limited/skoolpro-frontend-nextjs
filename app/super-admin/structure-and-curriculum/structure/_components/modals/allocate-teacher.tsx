"use client";

import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { Select } from "@/components/ui/form";
import FormModal from "@/components/ui/form-modal";
import { Spinner } from "@/components/animations";
import { useGetCurrentAcademicYear } from "@/features/academic-year/api/get-current-academic-year";
import { useGetAcademicYears } from "@/features/academic-year/api/list-academic-years";
import { useListClassSections } from "@/features/academic-year/api/list-class-sections";
import { useCreateAllocation } from "@/features/teacher-allocation/api/create-allocation";
import { useGetRecommendedTeachers } from "@/features/teacher-allocation/api/get-recommended-teachers";
import { useListAllocationsGrid } from "@/features/teacher-allocation/api/list-allocations-grid";
import { createSelectOptions, titleCase } from "@/lib/helpers";
import clsx from "clsx";
import { InfoCircle, TickSquare } from "iconsax-reactjs";
import { useMemo, useState } from "react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultAcademicYearId?: string;
}

const roleOptions: { value: "lead" | "assistant"; label: string }[] = [
  { value: "lead", label: "Lead" },
  { value: "assistant", label: "Assistant" },
];

export default function AllocateTeacher({
  open,
  onOpenChange,
  defaultAcademicYearId,
}: Props) {
  const [yearOverride, setYearOverride] = useState("");
  const [classSectionId, setClassSectionId] = useState("");
  const [assignmentId, setAssignmentId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [role, setRole] = useState<"lead" | "assistant">("lead");
  const [search, setSearch] = useState("");

  const { data: currentYear } = useGetCurrentAcademicYear({
    refetchOnWindowFocus: false,
  });
  const { data: yearsData, isPending: isYearsPending } = useGetAcademicYears();
  const { data: sectionsData, isPending: isSectionsPending } =
    useListClassSections({ refetchOnWindowFocus: false });

  const academicYearId =
    yearOverride || defaultAcademicYearId || currentYear?.id || "";

  const yearOptions = useMemo(() => {
    const options = createSelectOptions(yearsData, "id", "name") ?? [];
    if (!currentYear) return options;
    const current = {
      value: currentYear.id,
      label: `${currentYear.name} (Current)`,
    };
    return [
      current,
      ...options.filter((option) => option.value !== current.value),
    ];
  }, [yearsData, currentYear]);

  const sectionOptions = useMemo(
    () => createSelectOptions(sectionsData, "id", "name") ?? [],
    [sectionsData]
  );

  const selectedSection = useMemo(
    () => sectionsData?.find((section) => section.id === classSectionId),
    [sectionsData, classSectionId]
  );

  const { data: grid, isPending: isGridPending } = useListAllocationsGrid(
    {
      education_level_id: selectedSection?.education_level_id ?? "",
      academic_year_id: academicYearId || undefined,
    },
    { enabled: !!selectedSection, refetchOnWindowFocus: false }
  );

  const subjectOptions = useMemo(() => {
    if (!grid) return [];
    return grid.rows
      .filter(
        (row) =>
          row.cells.find((cell) => cell.class_section_id === classSectionId)
            ?.offered
      )
      .map((row) => {
        const lead = row.cells
          .find((cell) => cell.class_section_id === classSectionId)
          ?.allocations.find((allocation) => allocation.role === "lead");
        return {
          value: row.subject_level_assignment_id,
          label: lead
            ? `${row.subject.name} • Lead: ${lead.staff.name}`
            : row.subject.name,
        };
      });
  }, [grid, classSectionId]);

  const selectedRow = useMemo(
    () =>
      grid?.rows.find(
        (row) => row.subject_level_assignment_id === assignmentId
      ),
    [grid, assignmentId]
  );

  const existingLead = selectedRow?.cells
    .find((cell) => cell.class_section_id === classSectionId)
    ?.allocations.find((allocation) => allocation.role === "lead");

  const { data: recommendations, isPending: isRecommendationsPending } =
    useGetRecommendedTeachers(
      assignmentId,
      { class_section_id: classSectionId },
      {
        enabled: !!assignmentId && !!classSectionId,
        refetchOnWindowFocus: false,
      }
    );

  const filteredRecommendations = useMemo(() => {
    if (!recommendations) return [];
    const term = search.trim().toLowerCase();
    if (!term) return recommendations;
    return recommendations.filter((teacher) =>
      teacher.name.toLowerCase().includes(term)
    );
  }, [recommendations, search]);

  const { mutate: createAllocation, isPending: isCreating } =
    useCreateAllocation();

  const reset = () => {
    setYearOverride("");
    setClassSectionId("");
    setAssignmentId("");
    setStaffId("");
    setRole("lead");
    setSearch("");
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const hasClassAndSubject = !!classSectionId && !!assignmentId;

  const onAllocate = () => {
    if (!yearOverride && !defaultAcademicYearId && !currentYear?.id) {
      toast.error("Select an academic year");
      return;
    }
    if (!classSectionId || !assignmentId || !staffId) {
      toast.error("Select a class arm, subject offering and teacher");
      return;
    }
    createAllocation(
      {
        staff_id: staffId,
        subject_level_assignment_id: assignmentId,
        class_section_id: classSectionId,
        academic_year_id: academicYearId,
        role,
      },
      {
        onSuccess: () => {
          toast.success("Teacher allocated");
          reset();
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <FormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Allocate Teacher"
    >
      <div className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto">
        <Select
          name="academic_year_id"
          value={academicYearId}
          onChange={(value) => {
            setYearOverride(value);
            setAssignmentId("");
            setStaffId("");
          }}
          options={yearOptions}
          label="Select academic year"
          isLoading={isYearsPending}
        />

        <Select
          name="class_section_id"
          value={classSectionId}
          onChange={(value) => {
            setClassSectionId(value);
            setAssignmentId("");
            setStaffId("");
            setSearch("");
          }}
          options={sectionOptions}
          label="Select class arm"
          isLoading={isSectionsPending}
        />

        <Select
          name="subject_level_assignment_id"
          value={assignmentId}
          onChange={(value) => {
            setAssignmentId(value);
            setStaffId("");
            setSearch("");
          }}
          options={subjectOptions}
          label="Select subject offering"
          isLoading={isGridPending && !!selectedSection}
          disabled={!selectedSection}
        />

        {!hasClassAndSubject ? (
          <Text scale={"caption"} className="text-neutrals-600">
            Suggested teachers appear once you choose the class and subject
          </Text>
        ) : (
          <>
            {existingLead && role === "assistant" && (
              <div className="flex items-start gap-2">
                <InfoCircle
                  variant="Bulk"
                  size={16}
                  className="mt-0.5 shrink-0 text-warning-300"
                />
                <Text scale={"caption"} className="text-neutrals-700">
                  {existingLead.staff.name} is already the lead for{" "}
                  {selectedRow?.subject.name} • {selectedSection?.name} so this
                  teacher is added as an assistant. To replace, use &quot;Make
                  lead&quot; afterwards.
                </Text>
              </div>
            )}

            <Text
              scale={"content"}
              weight={"bold"}
              className="text-neutrals-900"
            >
              Suggested teachers
            </Text>

            {isRecommendationsPending ? (
              <div className="flex items-center justify-center py-4">
                <Spinner size={24} />
              </div>
            ) : filteredRecommendations.length === 0 ? (
              <Text scale={"caption"} className="text-neutrals-600">
                No suggested teachers found.
              </Text>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredRecommendations.map((teacher) => {
                  const isSelected = staffId === teacher.id;
                  return (
                    <button
                      key={teacher.id}
                      type="button"
                      onClick={() => setStaffId(teacher.id)}
                      className={clsx(
                        "flex w-full items-center gap-3 rounded-[12px] border bg-white px-4 py-3 text-left",
                        isSelected
                          ? "border-primary-500 bg-primary-bg"
                          : "border-grays-borders"
                      )}
                    >
                      <span
                        className={clsx(
                          "flex size-5 shrink-0 items-center justify-center rounded-full border",
                          isSelected
                            ? "border-primary-500"
                            : "border-neutrals-300"
                        )}
                      >
                        {isSelected && (
                          <span className="size-2.5 rounded-full bg-primary-500" />
                        )}
                      </span>

                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <Text scale={"caption"} className="text-neutrals-900">
                            {titleCase(teacher.name)}
                          </Text>
                          {teacher.teaches_section && (
                            <span className="flex items-center gap-1 text-[0.7rem] text-success-300">
                              <span className="size-1.5 rounded-full bg-success-300" />
                              Teaches{" "}
                              {selectedSection?.name.replace(/\s+/g, "")}
                            </span>
                          )}
                        </div>
                        <Text scale={"footnote"} className="text-neutrals-600">
                          {teacher.staff_number}
                        </Text>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search staff name"
              className="h-[3.18rem] w-full rounded-ml bg-[#F5F5FF] px-ml text-[0.875rem] md:text-[1rem] placeholder:text-neutrals-400 focus:bg-transparent focus:outline-primary-500 focus:outline-1"
            />
          </>
        )}

        <div className="flex flex-col gap-3">
          <Text scale={"caption"} weight={"bold"} className="text-neutrals-700">
            Role
          </Text>
          <div className="flex items-center gap-16">
            {roleOptions.map((option) => {
              const isSelected = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  className="flex items-center gap-2"
                >
                  <TickSquare
                    variant={isSelected ? "Bold" : "Linear"}
                    size={20}
                    className={
                      isSelected ? "text-primary-500" : "text-neutrals-300"
                    }
                  />
                  <Text scale={"caption"} className="text-neutrals-800">
                    {option.label}
                  </Text>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-6 *:flex-1">
          <Button variant="secondary" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onAllocate} loading={isCreating}>
            Allocate
          </Button>
        </div>
      </div>
    </FormModal>
  );
}
