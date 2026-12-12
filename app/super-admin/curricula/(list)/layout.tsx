import { ReactNode } from "react";

import CurriculaHeader from "./_components/curricula-header";
import CurriculaTabs from "./_components/curricula-tabs";

/** Shared frame for the Curricula and Standard tabs. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <CurriculaHeader />

      <div className="h-6" />

      <div className="flex w-full flex-col rounded-ml bg-white p-6">
        <CurriculaTabs />
        <div className="h-8" />

        {children}
      </div>
    </>
  );
}
