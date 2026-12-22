export type EnrollmentTrendPoint = {
  date: string;
  value: number;
  percentage: number;
};

export const ENROLLMENT_RANGE_OPTIONS = [
  { value: "2022-07-04", label: "4 July – 10 July" },
  { value: "2022-07-11", label: "11 July – 17 July" },
  { value: "2022-07-18", label: "18 July – 24 July" },
];

export const ENROLLMENT_TREND_DATA: Record<string, EnrollmentTrendPoint[]> = {
  "2022-07-04": [
    { date: "2022-07-04", value: 77, percentage: 77 },
    { date: "2022-07-05", value: 104, percentage: 96 },
    { date: "2022-07-06", value: 75, percentage: 75 },
    { date: "2022-07-07", value: 50, percentage: 50 },
    { date: "2022-07-08", value: 50, percentage: 50 },
    { date: "2022-07-09", value: 77, percentage: 77 },
    { date: "2022-07-10", value: 92, percentage: 92 },
  ],
  "2022-07-11": [
    { date: "2022-07-11", value: 62, percentage: 62 },
    { date: "2022-07-12", value: 84, percentage: 84 },
    { date: "2022-07-13", value: 70, percentage: 70 },
    { date: "2022-07-14", value: 58, percentage: 58 },
    { date: "2022-07-15", value: 66, percentage: 66 },
    { date: "2022-07-16", value: 88, percentage: 88 },
    { date: "2022-07-17", value: 95, percentage: 95 },
  ],
  "2022-07-18": [
    { date: "2022-07-18", value: 48, percentage: 48 },
    { date: "2022-07-19", value: 55, percentage: 55 },
    { date: "2022-07-20", value: 68, percentage: 68 },
    { date: "2022-07-21", value: 72, percentage: 72 },
    { date: "2022-07-22", value: 64, percentage: 64 },
    { date: "2022-07-23", value: 79, percentage: 79 },
    { date: "2022-07-24", value: 85, percentage: 85 },
  ],
};
