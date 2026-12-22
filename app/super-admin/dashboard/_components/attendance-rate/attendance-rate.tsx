"use client";

import { format, parseISO } from "date-fns";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { MiniSelector } from "@/components/common";
import { Text } from "@/components/ui";
import { cn } from "@/lib/utils";
import Card from "../card";
import {
  ATTENDANCE_RANGE_OPTIONS,
  ATTENDANCE_RATE_DATA,
  type AttendanceRatePoint,
} from "./attendance-rate-data";

type AttendanceRateChartPoint = AttendanceRatePoint & {
  remaining: number;
};

const LEGEND_ITEMS = [
  { label: "Total student", dotClassName: "bg-primary-100/50" },
  { label: "Attended classes", dotClassName: "bg-primary" },
  { label: "Missed classes", dotClassName: "bg-secondary-600" },
];

function AttendanceRateTooltip({ active, payload }: TooltipContentProps) {
  const point = payload?.[0]?.payload as AttendanceRateChartPoint | undefined;

  if (!active || !point) return null;

  return (
    <div className="rounded-ml border border-grays-borders bg-white px-4 py-3 shadow-lg">
      <Text
        as="p"
        scale="caption"
        className="mb-2 whitespace-nowrap text-neutrals-700"
      >
        {format(parseISO(point.date), "EEE, do MMM. yyyy")}
      </Text>
      <div className="flex flex-col gap-1">
        <TooltipRow label="Total student" value={point.total} />
        <TooltipRow label="Attended classes" value={point.attended} />
        <TooltipRow label="Missed classes" value={point.missed} />
      </div>
    </div>
  );
}

function TooltipRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <Text as="span" scale="caption" className="text-neutrals-700">
        {label}
      </Text>
      <Text as="span" scale="caption" weight="accent" className="text-primary">
        {value}
      </Text>
    </div>
  );
}

export default function AttendanceRate() {
  const [selectedRange, setSelectedRange] = useState(
    ATTENDANCE_RANGE_OPTIONS[0].value
  );
  const data: AttendanceRateChartPoint[] = (
    ATTENDANCE_RATE_DATA[selectedRange] ?? []
  ).map((point) => ({
    ...point,
    remaining: Math.max(point.total - point.attended - point.missed, 0),
  }));

  return (
    <Card
      title="Attendance Rate"
      titleComponent={
        <MiniSelector
          items={ATTENDANCE_RANGE_OPTIONS}
          value={selectedRange}
          onValueChange={(value) => {
            if (typeof value === "string") setSelectedRange(value);
          }}
        />
      }
    >
      <div className="mt-6 h-70 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 24, right: 16, bottom: 0, left: 0 }}
            barSize={10}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--color-neutrals-100)"
            />
            <XAxis
              dataKey="date"
              tickFormatter={(date: string) => format(parseISO(date), "EEE")}
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              tick={{ fill: "var(--color-neutrals-700)", fontSize: 12 }}
            />
            <YAxis
              domain={[0, 1000]}
              ticks={[0, 200, 400, 600, 800, 1000]}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={40}
              tick={{ fill: "var(--color-neutrals-700)", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: "var(--color-primary-bg)", fillOpacity: 0.5 }}
              content={AttendanceRateTooltip}
              wrapperStyle={{ outline: "none" }}
            />
            <Bar
              dataKey="attended"
              stackId="attendance"
              fill="var(--color-primary)"
              radius={[0, 0, 4, 4]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="missed"
              stackId="attendance"
              fill="var(--color-secondary-600)"
              isAnimationActive={false}
            />
            <Bar
              dataKey="remaining"
              stackId="attendance"
              fill="var(--color-primary-100)"
              fillOpacity={0.5}
              radius={[6, 6, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        {LEGEND_ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span
              className={cn("size-2.5 rounded-full", item.dotClassName)}
            />
            <Text scale="caption" className="text-neutrals-700">
              {item.label}
            </Text>
          </div>
        ))}
      </div>
    </Card>
  );
}
