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
import { titleCase } from "@/lib/helpers";
import { Edit, CloseSquare } from "iconsax-reactjs";
import { Spinner } from "@/components/animations";
import { keepPreviousData } from "@tanstack/react-query";

interface Props {
  params?: {
    yearId: string | undefined;
    classes: string | undefined;
    teacher: string | undefined;
    isActive: 1 | 0 | undefined;
  };
}
const headRow = ["Teacher", "Subject", "Class", "Role", "Status", "Action"];

export default function List({ params }: Props) {
  const { data, isPending } = useListAllocations(
    params && {
      academic_year_id: params.yearId,
      staff_id: params.teacher,
      class_section_id: params.classes,
      is_active: params.isActive,
    },
    { refetchOnWindowFocus: false, placeholderData: keepPreviousData }
  );

  if (isPending) {
    return (
      <div className="flex items-center justify-center">
        <Spinner />
      </div>
    );
  }
  return (
    <div>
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
                                    <button
                                      className="py-1.5 px-2 rounded-[12px] text-[0.75rem] flex items-center border border-grays-borders"
                                      onClick={() => alert("Not implemented")}
                                    >
                                      <Text
                                        scale={"captionMobile"}
                                        className="text-neutrals-700"
                                      >
                                        Make lead
                                      </Text>
                                    </button>

                                    <button
                                      className="py-1.5 px-2 rounded-[12px] text-[0.75rem] flex items-center border border-grays-borders"
                                      onClick={() => alert("Not implemented")}
                                    >
                                      <Text
                                        scale={"captionMobile"}
                                        className="text-neutrals-700"
                                      >
                                        Remove
                                      </Text>
                                    </button>
                                  </>
                                )}

                                {b.role === "lead" && (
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
                                )}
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
    </div>
  );
}
