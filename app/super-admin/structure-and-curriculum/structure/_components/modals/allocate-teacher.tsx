"use client";

import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { Select } from "@/components/ui/form";
import FormModal from "@/components/ui/form-modal";
import { Spinner } from "@/components/animations";
import { useCreateAllocation } from "@/features/teacher-allocation/api/create-allocation";
import { useGetAllocationOptions } from "@/features/teacher-allocation/api/get-allocation-options";
import { useGetRecommendedTeachers } from "@/features/teacher-allocation/api/get-recommended-teachers";
import { titleCase } from "@/lib/helpers";
import clsx from "clsx";
import { InfoCircle, TickSquare } from "iconsax-reactjs";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useListStaff } from "@/features/user-management/staff-management/api/list-staff";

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

  const selectedYearId = yearOverride || defaultAcademicYearId || "";

  const { data, isPending: isOptionsPending } = useGetAllocationOptions(
    selectedYearId ? { academic_year_id: selectedYearId } : undefined,
    { refetchOnWindowFocus: false }
  );

  const { data: staffPicker, isPending: isStaffPending } = useListStaff(
    { category: "teaching" },
    {
      enabled: open,
      refetchOnWindowFocus: false,
    }
  );

  const staffOptions = useMemo(
    () =>
      (staffPicker?.data ?? []).map((staff) => ({
        value: staff.id,
        label: titleCase(`${staff.first_name} ${staff.last_name}`.trim()),
      })),
    [staffPicker]
  );

  const academicYearId =
    selectedYearId || data?.academic_year_id || "";

  const yearOptions = useMemo(
    () =>
      (data?.academic_years ?? []).map((year) => ({
        value: year.id,
        label: year.status === "current" ? `${year.name} (Current)` : year.name,
      })),
    [data]
  );

  const sections = useMemo(
    () =>
      (data?.levels ?? []).flatMap((level) =>
        level.sections.map((section) => ({
          id: section.id,
          name: section.name,
          offerings: section.offerings,
        }))
      ),
    [data]
  );

  const sectionOptions = useMemo(
    () =>
      sections.map((section) => ({ value: section.id, label: section.name })),
    [sections]
  );

  const selectedSection = useMemo(
    () => sections.find((section) => section.id === classSectionId),
    [sections, classSectionId]
  );

  const subjectOptions = useMemo(
    () =>
      (selectedSection?.offerings ?? []).map((offering) => ({
        value: offering.subject_level_assignment_id,
        label: offering.lead
          ? `${offering.subject.name} • Lead: ${offering.lead.name}`
          : offering.subject.name,
      })),
    [selectedSection]
  );

  const selectedOffering = useMemo(
    () =>
      selectedSection?.offerings.find(
        (offering) => offering.subject_level_assignment_id === assignmentId
      ),
    [selectedSection, assignmentId]
  );

  const existingLead = selectedOffering?.lead;

  const { data: recommendations, isPending: isRecommendationsPending } =
    useGetRecommendedTeachers(
      assignmentId,
      { class_section_id: classSectionId },
      {
        enabled: !!assignmentId && !!classSectionId,
        refetchOnWindowFocus: false,
      }
    );

  const { mutate: createAllocation, isPending: isCreating } =
    useCreateAllocation();

  const reset = () => {
    setYearOverride("");
    setClassSectionId("");
    setAssignmentId("");
    setStaffId("");
    setRole("lead");
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const hasClassAndSubject = !!classSectionId && !!assignmentId;

  const onAllocate = () => {
    if (!academicYearId) {
      toast.error("Select an academic year");
      return;
    }
    if (!classSectionId || !assignmentId || !staffId) {
      toast.error("Select a class arm, subject offering and teacher");
      return;
    }
    if (existingLead && role === "lead") {
      toast.error(
        "A lead already exists for this subject. Select Assistant or replace the lead."
      );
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
            setClassSectionId("");
            setAssignmentId("");
            setStaffId("");
          }}
          options={yearOptions}
          label="Select academic year"
          isLoading={isOptionsPending}
        />

        <Select
          name="class_section_id"
          value={classSectionId}
          onChange={(value) => {
            setClassSectionId(value);
            setAssignmentId("");
            setStaffId("");
          }}
          options={sectionOptions}
          label="Select class arm"
          isLoading={isOptionsPending}
        />

        <Select
          name="subject_level_assignment_id"
          value={assignmentId}
          onChange={(value) => {
            setAssignmentId(value);
            setStaffId("");
          }}
          options={subjectOptions}
          label="Select subject offering"
          disabled={!selectedSection}
        />

        {existingLead && (
          <div className="flex items-start gap-2">
            <InfoCircle
              variant="Bulk"
              size={20}
              className={clsx(
                "mt-0.5 shrink-0",
                role === "lead" ? "text-error-300" : "text-warning-300"
              )}
            />
            {role === "lead" ? (
              <Text scale={"caption"} className="text-neutrals-700">
                {titleCase(existingLead.name)} is already the lead for{" "}
                {selectedOffering?.subject.name} • {selectedSection?.name}.
                Select Assistant to add this teacher as an assistant, or use
                &quot;Make lead&quot; afterwards to replace the existing lead.
              </Text>
            ) : (
              <Text scale={"caption"} className="text-neutrals-700">
                {titleCase(existingLead.name)} is already the lead for{" "}
                {selectedOffering?.subject.name} • {`${selectedSection?.name} `}{" "}
                so this teacher is added as an assistant. To replace, use
                &quot;Make lead&quot; afterwards.
              </Text>
            )}
          </div>
        )}

        {!hasClassAndSubject ? (
          <Text scale={"caption"} className="text-neutrals-600">
            Suggested teachers appear once you choose the class and subject
          </Text>
        ) : (
          <>
            <Text
              scale={"content"}
              weight={"accent"}
              className="text-neutrals-700"
            >
              Suggested teachers
            </Text>

            {isRecommendationsPending ? (
              <div className="flex items-center justify-center py-4">
                <Spinner size={24} />
              </div>
            ) : !recommendations || recommendations.length === 0 ? (
              <Text scale={"caption"} className="text-neutrals-600">
                No suggested teachers found.
              </Text>
            ) : (
              <div className="flex flex-col gap-2">
                {recommendations.map((teacher) => {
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
          </>
        )}

        <Select
          name="staff_id"
          value={staffId}
          onChange={setStaffId}
          options={staffOptions}
          label="Select teacher"
          searchable
          isLoading={isStaffPending}
          isLoadingText="Loading staff"
        />

        <div className="flex flex-col gap-3">
          <Text
            scale={"content"}
            weight={"accent"}
            className="text-neutrals-700"
          >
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
