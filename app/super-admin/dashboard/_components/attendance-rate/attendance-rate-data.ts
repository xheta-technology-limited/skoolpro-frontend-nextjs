export type AttendanceRatePoint = {
  date: string;
  total: number;
  attended: number;
  missed: number;
};

export const ATTENDANCE_RANGE_OPTIONS = [
  { value: "2022-07-04", label: "4 July – 10 July" },
  { value: "2022-07-11", label: "11 July – 17 July" },
  { value: "2022-07-18", label: "18 July – 24 July" },
];

export const ATTENDANCE_RATE_DATA: Record<string, AttendanceRatePoint[]> = {
  "2022-07-04": [
    { date: "2022-07-04", total: 850, attended: 285, missed: 240 },
    { date: "2022-07-05", total: 635, attended: 215, missed: 185 },
    { date: "2022-07-06", total: 500, attended: 170, missed: 155 },
    { date: "2022-07-07", total: 635, attended: 215, missed: 185 },
    { date: "2022-07-08", total: 735, attended: 250, missed: 215 },
    { date: "2022-07-09", total: 505, attended: 170, missed: 155 },
    { date: "2022-07-10", total: 1000, attended: 335, missed: 280 },
  ],
  "2022-07-11": [
    { date: "2022-07-11", total: 790, attended: 280, missed: 230 },
    { date: "2022-07-12", total: 610, attended: 205, missed: 175 },
    { date: "2022-07-13", total: 480, attended: 165, missed: 150 },
    { date: "2022-07-14", total: 650, attended: 230, missed: 190 },
    { date: "2022-07-15", total: 700, attended: 245, missed: 205 },
    { date: "2022-07-16", total: 520, attended: 175, missed: 160 },
    { date: "2022-07-17", total: 940, attended: 320, missed: 265 },
  ],
  "2022-07-18": [
    { date: "2022-07-18", total: 810, attended: 290, missed: 235 },
    { date: "2022-07-19", total: 600, attended: 200, missed: 170 },
    { date: "2022-07-20", total: 510, attended: 175, missed: 155 },
    { date: "2022-07-21", total: 620, attended: 215, missed: 180 },
    { date: "2022-07-22", total: 720, attended: 255, missed: 210 },
    { date: "2022-07-23", total: 490, attended: 165, missed: 150 },
    { date: "2022-07-24", total: 970, attended: 330, missed: 275 },
  ],
};
