"use client";

import { Text } from "@/components/ui";
import {
  TableWrapper,
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { useListAllocations } from "@/features/teacher-allocation/api/list-allocations";
import { useSetLead } from "@/features/teacher-allocation/api/set-lead";
import { useDeleteAllocation } from "@/features/teacher-allocation/api/delete-allocation";
import { DeleteModal, Pagination } from "@/components/common";
import { titleCase } from "@/lib/helpers";
import { Spinner } from "@/components/animations";
import { keepPreviousData } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

interface Props {
  params?: {
    yearId: string | undefined;
    classes: string | undefined;
    teacher: string | undefined;
    isActive: 1 | 0 | undefined;
  };
}
const headRow = ["Teacher", "Subject", "Class", "Role", "Status", "Action"];

function MakeLeadButton({ allocationId }: { allocationId: string }) {
  const { mutate: setLead, isPending } = useSetLead(allocationId);

  const onMakeLead = () => {
    setLead(undefined, {
      onSuccess: () => toast.success("Teacher set as lead"),
    });
  };

  return (
    <button
      className="py-1.5 px-2 rounded-[12px] text-[0.75rem] flex items-center border border-grays-borders disabled:opacity-50 disabled:cursor-not-allowed"
      onClick={onMakeLead}
      disabled={isPending}
    >
      <Text scale={"captionMobile"} className="text-neutrals-700">
        Make lead
      </Text>
    </button>
  );
}

export default function List({ params }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const filterKey = [
    params?.yearId,
    params?.classes,
    params?.teacher,
    params?.isActive,
  ].join("|");
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const { mutate: deleteAllocation, isPending: isDeleting } =
    useDeleteAllocation();

  const { data, isPending } = useListAllocations(
    params && {
      academic_year_id: params.yearId,
      staff_id: params.teacher,
      class_section_id: params.classes,
      is_active: params.isActive,
      page,
    },
    { refetchOnWindowFocus: false, placeholderData: keepPreviousData }
  );

  const meta = data?.meta;

  const onConfirmDelete = () => {
    if (!deleteId) return;
    deleteAllocation(
      { allocationId: deleteId },
      {
        onSuccess: () => {
          setDeleteId(null);
          toast.success("Allocation removed");
        },
      }
    );
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center">
        <Spinner />
      </div>
    );
  }
  return (
    <div>
      <DeleteModal
        loading={isDeleting}
        open={!!deleteId}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        description="This teacher will be removed from this subject and class."
        onConfirm={onConfirmDelete}
      />
      <div className="rounded-ml bg-primary-bg p-6 border border-primary-100">
        {data?.data?.length === 0 ? (
          <Text scale={"caption"} className="text-neutrals-800">
            No teacher allocations have been made yet.
          </Text>
        ) : (
          //   : !params.selectedClass ? (
          //   <Text scale={"caption"} className="text-neutrals-800">
          //     Select a class.
          //   </Text>
          // )
          <>
            {" "}
            {data?.data && (
              <TableWrapper>
                <Table>
                  <TableHeader>
                    <TableRow>
                      {headRow.map((col, index) => {
                        const isMiddle =
                          index != 0 && index != headRow.length - 1;
                        const style = isMiddle
                          ? "border-t-[1px] border-b-[1px]"
                          : "";
                        return (
                          <TableHead className={style} key={col}>
                            {col}
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {data?.data.map((b, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">
                          {titleCase(b.staff.name) || ""}
                        </TableCell>
                        <TableCell>
                          {b.subject_assignment.subject.name || "-"}
                        </TableCell>
                        <TableCell>{b.class_section?.name}</TableCell>
                        <TableCell>
                          <Text
                            scale={"caption"}
                            style={{
                              color:
                                b.role === "lead"
                                  ? "var(--color-success-300)"
                                  : "var(--color-secondary-900)",
                            }}
                          >
                            {b.role_label || "-"}
                          </Text>
                        </TableCell>

                        <TableCell
                          style={{
                            color: b.is_active
                              ? "var(--color-success-300)"
                              : "var(--color-neutrals-600)",
                          }}
                        >
                          {b.is_active ? "Active" : "Inactive"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2.5 items-center">
                            {b.is_active ? (
                              <>
                                {b.role !== "lead" && (
                                  <>
                                    <MakeLeadButton allocationId={b.id} />
                                  </>
                                )}

                                {/* {b.role === "lead" && (
                                  <>
                                    <button
                                      className="py-1.5 px-2 rounded-[12px] text-[0.75rem] flex items-center border border-grays-borders"
                                      onClick={() => alert("Not implemented")}
                                    >
                                      <Text
                                        scale={"captionMobile"}
                                        className="text-neutrals-700"
                                      >
                                        Edit
                                      </Text>
                                    </button>
                                  </>
                                )} */}
                                <button
                                  className="py-1.5 px-2 rounded-[12px] text-[0.75rem] flex items-center border border-grays-borders"
                                  onClick={() => setDeleteId(b.id)}
                                >
                                  <Text
                                    scale={"captionMobile"}
                                    className="text-neutrals-700"
                                  >
                                    Remove
                                  </Text>
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  className="py-1.5 px-2 rounded-[12px] text-[0.75rem] flex items-center border border-grays-borders"
                                  onClick={() => alert("Not implemented")}
                                >
                                  Reactivate
                                </button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableWrapper>
            )}
          </>
        )}
      </div>

      {meta && meta.total > 0 && (
        <Pagination
          currentPage={meta.current_page}
          totalItems={meta.total}
          pageSize={meta.per_page}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
