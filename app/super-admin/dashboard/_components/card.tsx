"use client";
import { Text } from "@/components/ui";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

type Props = {
  title: string;
  titleComponent: ReactNode;
  children: ReactNode;
} & React.ComponentProps<"div">;
export default function Card({
  children,
  title,
  titleComponent,
  ...props
}: Props) {
  return (
    <div
      className={cn([
        "rounded-ml p-6 border border-grays-borders bg-white",
        props.className,
      ])}
      {...props}
    >
      <div className="flex items-center justify-between w-full">
        <Text scale={"highlight"} weight={"accent"}>
          {title}
        </Text>
        {titleComponent}
      </div>
      {children}
    </div>
  );
}
