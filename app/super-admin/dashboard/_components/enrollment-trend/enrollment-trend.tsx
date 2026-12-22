"use client";

import { format, parseISO } from "date-fns";
import { useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { MiniSelector } from "@/components/common";
import { Text } from "@/components/ui";
import Card from "../card";
import {
  ENROLLMENT_RANGE_OPTIONS,
  ENROLLMENT_TREND_DATA,
  type EnrollmentTrendPoint,
} from "./enrollment-trend-data";

function EnrollmentTrendTooltip({ active, payload }: TooltipContentProps) {
  const point = payload?.[0]?.payload as EnrollmentTrendPoint | undefined;

  if (!active || !point) return null;

  return (
    <div className="rounded-ml border border-grays-borders bg-white px-4 py-3 text-center shadow-lg">
      <Text
        as="p"
        scale="caption"
        className="whitespace-nowrap text-neutrals-700"
      >
        {format(parseISO(point.date), "EEE, do MMM. yyyy")}
      </Text>
      <Text as="p" scale="content" weight="bold" className="text-primary">
        {point.percentage}%
      </Text>
    </div>
  );
}

export default function EnrollmentTrend() {
  const [selectedRange, setSelectedRange] = useState(
    ENROLLMENT_RANGE_OPTIONS[0].value
  );
  const data = ENROLLMENT_TREND_DATA[selectedRange] ?? [];

  return (
    <Card
      title="Enrollment Trend"
      titleComponent={
        <MiniSelector
          items={ENROLLMENT_RANGE_OPTIONS}
          value={selectedRange}
          onValueChange={(value) => {
            if (typeof value === "string") setSelectedRange(value);
          }}
        />
      }
    >
      <div className="mt-6 h-70 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 24, right: 16, bottom: 0, left: 0 }}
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
              domain={[0, 110]}
              ticks={[0, 25, 50, 75, 100]}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={36}
              tick={{ fill: "var(--color-neutrals-700)", fontSize: 12 }}
            />
            <Tooltip
              cursor={false}
              content={EnrollmentTrendTooltip}
              wrapperStyle={{ outline: "none" }}
            />
            <Area
              type="linear"
              dataKey="value"
              stroke="none"
              fill="var(--color-primary-bg)"
              fillOpacity={1}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
              tooltipType="none"
            />
            <Line
              type="linear"
              dataKey="value"
              stroke="var(--color-primary)"
              strokeWidth={2.5}
              dot={{
                r: 4.5,
                fill: "var(--color-base-white)",
                stroke: "var(--color-primary)",
                strokeWidth: 2.5,
              }}
              activeDot={{
                r: 5.5,
                fill: "var(--color-base-white)",
                stroke: "var(--color-primary)",
                strokeWidth: 2.5,
              }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
