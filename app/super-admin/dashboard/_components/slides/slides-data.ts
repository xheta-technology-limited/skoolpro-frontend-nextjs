export type StatIconKey =
  | "students"
  | "teachers_staff"
  | "parents"
  | "classes"
  | "fees_paid"
  | "withdrawal"
  | "fees_expected"
  | "fees_balance";

export type DashboardStat = {
  id: string;
  title: string;
  icon: StatIconKey;
  value: string | number;
  trend?: number;
  href: string;
};

export const DASHBOARD_STATS: DashboardStat[] = [
  {
    id: "total_students_enrolled",
    title: "Total Students Enrolled",
    icon: "students",
    value: 500,
    trend: 50.8,
    href: "/super-admin/user-management/student-management?origin=dashboard",
  },
  {
    id: "total_teachers_staff",
    title: "Total Teachers & Staff",
    icon: "teachers_staff",
    value: 50,
    trend: 50.8,
    href: "/super-admin/user-management/staff-management",
  },
  {
    id: "total_parents_onboard",
    title: "Total Parents Onboard",
    icon: "parents",
    value: 150,
    trend: 50.8,
    href: "/super-admin/user-management/parent-management",
  },
  {
    id: "total_classes_created",
    title: "Total Classes Created",
    icon: "classes",
    value: 6,
    href: "/super-admin/structure-and-curriculum/structure?tab=classes",
  },
  {
    id: "total_fees_paid",
    title: "Total Fees Paid",
    icon: "fees_paid",
    value: "₦10,000,000",
    href: "/super-admin/fees",
  },
  {
    id: "total_withdrawal",
    title: "Total Withdrawal",
    icon: "withdrawal",
    value: "₦5,000,000",
    href: "/super-admin/fees",
  },
  {
    id: "total_fees_expected",
    title: "Total Fees Expected",
    icon: "fees_expected",
    value: "₦500,000",
    href: "/super-admin/fees",
  },
  {
    id: "total_fees_balance",
    title: "Total Fees Balance",
    icon: "fees_balance",
    value: "₦5,000,000",
    href: "/super-admin/fees",
  },
];
