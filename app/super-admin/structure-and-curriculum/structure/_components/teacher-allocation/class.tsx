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
import { Spinner } from "@/components/animations";
import { useListAllocationsGrid } from "@/features/teacher-allocation/api/list-allocations-grid";
import {
  AllocationGridAllocation,
  AllocationGridCell,
} from "@/features/teacher-allocation/types/api/list-allocations-grid-type";
import { titleCase } from "@/lib/helpers";

interface Props {
  academicYearId?: string;
  educationLevelId: string;
}

function roleLabel(role: string) {
  return role === "lead" ? "Lead" : "Asst";
}

function roleColor(role: string) {
  return role === "lead"
    ? "var(--color-success-300)"
    : "var(--color-warning-300)";
}

function sortAllocations(allocations: AllocationGridAllocation[]) {
  const rank = (role: string) => (role === "lead" ? 0 : 1);
  return [...allocations].sort((a, b) => rank(a.role) - rank(b.role));
}

export default function ClassView({ academicYearId, educationLevelId }: Props) {
  const { data, isPending } = useListAllocationsGrid(
    {
      education_level_id: educationLevelId,
      academic_year_id: academicYearId,
    },
    { refetchOnWindowFocus: false }
  );

  if (isPending) {
    return (
      <div className="flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const sections = data?.sections ?? [];
  const headRow = ["Subject", ...sections.map((section) => section.name)];

  return (
    <div>
      <div className="rounded-ml bg-primary-bg p-6 border border-primary-100">
        {!data || data.rows.length === 0 || data.sections.length === 0 ? (
          <Text scale={"caption"} className="text-neutrals-800">
            No teacher allocations have been made yet.
          </Text>
        ) : (
          <TableWrapper>
            <Table>
              <TableHeader>
                <TableRow>
                  {headRow.map((col, index) => {
                    const isMiddle = index != 0 && index != headRow.length - 1;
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
                {data.rows.flatMap((row) => {
                  const cells = sections.map((section) =>
                    row.cells.find(
                      (cell) => cell.class_section_id === section.id
                    )
                  );
                  const lineCount = Math.max(
                    1,
                    ...cells.map((cell) => cell?.allocations.length ?? 0)
                  );

                  const sectionOnlyName =
                    row.scope === "section"
                      ? sections.find(
                          (section) => section.id === row.class_section_id
                        )?.name
                      : undefined;
                  const annotation = sectionOnlyName
                    ? `${sectionOnlyName} only`
                    : !row.is_compulsory
                    ? "Optional"
                    : undefined;

                  return Array.from({ length: lineCount }, (_, lineIndex) => (
                    <TableRow
                      key={`${row.subject_level_assignment_id}-${lineIndex}`}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Text scale={"content"}>
                            {titleCase(row.subject.name)}
                          </Text>
                          {annotation && (
                            <Text
                              scale={"footnote"}
                              className="text-neutrals-600"
                            >
                              {annotation}
                            </Text>
                          )}
                        </div>
                      </TableCell>
                      {sections.map((section, sectionIndex) => (
                        <TableCell key={section.id}>
                          <CellContent
                            cell={cells[sectionIndex]}
                            lineIndex={lineIndex}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                  ));
                })}
              </TableBody>
            </Table>
          </TableWrapper>
        )}
      </div>
    </div>
  );
}

function CellContent({
  cell,
  lineIndex,
}: {
  cell?: AllocationGridCell;
  lineIndex: number;
}) {
  if (!cell || !cell.offered) {
    return (
      <Text scale={"caption"} className="text-neutrals-600">
        Not offered by arm
      </Text>
    );
  }

  const allocation = cellsAllocation(cell, lineIndex);

  if (allocation) {
    return (
      <div className="flex items-center gap-2">
        <Text scale={"caption"} style={{ color: roleColor(allocation.role) }}>
          {roleLabel(allocation.role)}
        </Text>
        <Text scale={"caption"} className="text-neutrals-800">
          {titleCase(allocation.staff.name)}
        </Text>
      </div>
    );
  }

  if (lineIndex === 0 && !cell.has_lead) {
    return (
      <Text scale={"caption"} className="text-destructive">
        No lead assigned
      </Text>
    );
  }

  return (
    <Text scale={"caption"} className="text-neutrals-600">
      Nil
    </Text>
  );
}

function cellsAllocation(cell: AllocationGridCell, lineIndex: number) {
  return sortAllocations(cell.allocations)[lineIndex];
}
