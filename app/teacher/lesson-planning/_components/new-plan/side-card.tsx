import type { ReactNode } from "react";

/** White rounded card used in the editor's narrow side column. */
export default function SideCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-ml bg-white p-6">
      <h2 className="text-[16px] uppercase text-neutrals-700">{title}</h2>
      {children}
    </section>
  );
}
