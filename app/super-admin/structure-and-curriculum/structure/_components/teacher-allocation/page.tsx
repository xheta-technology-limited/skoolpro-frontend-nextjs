"use client";
import { MiniSelector } from "@/components/common";
import { Text } from "@/components/ui";
import { Button } from "@/components/ui/custom-button";
import { useListLevels } from "@/features/academic-year/api/list-levels";
import { useProgressRouter } from "@/features/page-loader";
import { AddSquare } from "iconsax-reactjs";
import { useState } from "react";
import List from "./list";

export default function TeacherAllocation() {
  const router = useProgressRouter();

  const [viewState, setViewState] = useState<"class" | "list">("class");

  const [year, setYear] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [teachers, setTeachers] = useState<string | null>(null);
  const [isActive, setActive] = useState<1 | 0 | null>(null);

  const { data: levelData, isPending: isLevelsPending } = useListLevels({
    refetchOnWindowFocus: false,
  });

  return (
    <div>
      <div className="w-full mb-4 flex flex-wrap gap-2 justify-between items-center">
        <div className="flex flex-col gap-1 text-left max-w-146.5">
          <div className="flex gap-2 items-center">
            <Text className="text-neutrals-700" scale={"highlight"}>
              TEACHING ALLOCATION {`{academic_year_here}`}
            </Text>
          </div>
        </div>

        <div className="flex gap-6 items-center">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => alert("not implemented")}
          >
            Copy from last year
          </Button>

          <Button
            onClick={() => alert("Not implemented")}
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

      <div className="flex w-full mb-4 justify-between items-center">
        <div className="flex gap-3 items-center">
          <MiniSelector label="2026/2027(Current)" items={[]} />
          <MiniSelector label="All classes" items={[]} />
          {viewState === "list" && (
            <>
              <MiniSelector label="All teachers" items={[]} />
              <MiniSelector label="Active only" items={[]} />
            </>
          )}
        </div>

        <div className="flex gap-2">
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

      {viewState === "class" ? <></> : <List />}
    </div>
  );
}
