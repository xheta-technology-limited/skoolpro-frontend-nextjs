"use client";

import { useSearchParams } from "next/navigation";
import { Stages, EducationStructure } from "./_components/education-structure";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ClassStructure from "./_components/class-structure/classes";
import TeacherAllocation from "./_components/teacher-allocation/page";

export default function Structure() {
  const params = useSearchParams();
  const activeTab = params.get("tab");
  const router = useRouter();

  useEffect(() => {
    if (
      params.get("tab") === "classes" ||
      params.get("tab") === "teacher-allocation"
    ) {
      return;
    } else {
      router.push("?tab=education");
    }
  }, []);
  return (
    <>
      {activeTab === "education" ? (
        <Education />
      ) : activeTab === "classes" ? (
        <ClassStructure />
      ) : activeTab === "teacher-allocation" ? (
        <TeacherAllocation />
      ) : null}
    </>
  );
}

const Education = () => {
  return (
    <div className="flex gap-8 flex-col">
      <EducationStructure />
      <Stages />
    </div>
  );
};
