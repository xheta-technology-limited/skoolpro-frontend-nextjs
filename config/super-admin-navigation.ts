import {
  Home,
  UserEdit,
  MoneyChange,
  Book,
  Book1,
  BookSaved,
  Building,
  Hospital,
  Bookmark,
  Car,
  Buildings,
  DirectNotification,
  Setting2,
  type Icon,
  LogoutCurve,
  UserOctagon,
  Document,
} from "iconsax-reactjs";

export type DashboardNavigationItem = {
  label: string;
  href: string;
  icon: Icon | null;
  children?: DashboardNavigationItem[];
  keywords?: string[];
};

export const dashboardNavigation: DashboardNavigationItem[] = [
  {
    label: "Dashboard",
    href: "/super-admin/dashboard",
    icon: Home,
  },
  {
    label: "Users",
    href: "/super-admin/user-management",
    icon: UserEdit,
    children: [
      {
        label: "Staff Management",
        href: "/super-admin/user-management/staff-management",
        icon: UserOctagon,
      },
      {
        label: "Role Management",
        href: "/super-admin/user-management/role-management/roles",
        icon: UserOctagon,
        keywords: [
          "role",
          "roles",
          "permission",
          "permissions",
          "restriction",
          "restrictions",
          "access control",
        ],
        children: [
          {
            label: "Roles",
            href: "/super-admin/user-management/role-management/roles",
            icon: null,
            keywords: ["roles", "role list", "create role", "clone role"],
          },
          {
            label: "Permission Catalog",
            href: "/super-admin/user-management/role-management/permission-catalog",
            icon: null,
            keywords: ["permissions", "catalog"],
          },
          {
            label: "Restrictions (People)",
            href: "/super-admin/user-management/role-management/restriction/people",
            icon: null,
            keywords: ["restrictions", "people", "user restriction"],
          },
          {
            label: "Restrictions (Roles)",
            href: "/super-admin/user-management/role-management/restriction/roles",
            icon: null,
            keywords: ["restrictions", "role restriction"],
          },
        ],
      },
    ],
  },
  {
    label: "Students",
    href: "/super-admin/user-management/student-management/?origin=dashboard",
    icon: UserOctagon,
  },
  {
    label: "Accounting",
    href: "/super-admin/fees",
    icon: MoneyChange,
  },
  {
    label: "Structure & Curriculum",
    href: "/super-admin/structure-and-curriculum/structure",
    icon: Book1,
    children: [
      {
        label: "Classes structure",
        href: "/super-admin/structure-and-curriculum/structure?tab=classes",
        icon: null,
      },
      {
        label: "Add class",
        href: "/super-admin/structure-and-curriculum/structure?tab=classes&add-class=true",
        icon: null,
      },
      {
        label: "Add subject",
        href: "/super-admin/structure-and-curriculum/curriculum?tab=subjects&add-subject=true",
        icon: null,
      },
      {
        label: "Class subjects",
        href: "/super-admin/structure-and-curriculum/curriculum?tab=class-subjects",
        icon: null,
      },
      {
        label: "All subjects",
        href: "/super-admin/structure-and-curriculum/curriculum?tab=subjects",
        icon: null,
      },
    ],
  },
  {
    label: "Curricula",
    href: "/super-admin/curricula",
    icon: BookSaved,
    keywords: ["curricula", "curriculum", "syllabus", "syllabi"],
  },
  {
    label: "Exam & Result",
    href: "/super-admin/exams",
    icon: Book,
  },
  {
    label: "Hostel",
    href: "/super-admin/hostel",
    icon: Building,
  },
  {
    label: "Health",
    href: "/super-admin/health",
    icon: Hospital,
  },
  {
    label: "Library",
    href: "/super-admin/library",
    icon: Bookmark,
  },
  {
    label: "Transport",
    href: "/super-admin/transport",
    icon: Car,
  },
  {
    label: "My School",
    href: "/super-admin/school-onboarding",
    icon: Buildings,
    children: [
      {
        label: "School Record",
        href: "/super-admin/school-onboarding/school-record",
        icon: null,
      },
      {
        label: "Academic Year",
        href: "/super-admin/school-onboarding/academic-year",
        icon: null,
      },
      {
        label: "Promotion",
        href: "/super-admin/school-onboarding/promotion",
        icon: null,
      },
      {
        label: "Subscriptions",
        href: "/super-admin/school-onboarding/subscriptions",
        icon: null,
      },
      {
        label: "Grading System",
        href: "/super-admin/school-onboarding/grading",
        icon: null,
        children: [
          {
            label: "Add grade scale",
            href: "/super-admin/school-onboarding/grading?add-grade-scale=true",
            icon: null,
          },
          {
            label: "Add grade scheme",
            href: "/super-admin/school-onboarding/grading?add-grade-scheme=true",
            icon: null,
          },
        ],
      },
      {
        label: "Comment bank",
        href: "/super-admin/school-onboarding/comment-bank",
        icon: null,
        children: [
          {
            label: "Add comment",
            href: "/super-admin/school-onboarding/comment-bank?add-comment=true",
            icon: null,
          },
          {
            label: "Seed grade scale",
            href: "/super-admin/school-onboarding/comment-bank?seed-scale=true",
            icon: null,
          },
        ],
      },
    ],
  },
  {
    label: "Document",
    href: "/super-admin/document-management/owner-document",
    icon: Document,
  },
  {
    label: "Notification",
    href: "/super-admin/notifications",
    icon: DirectNotification,
  },
  {
    label: "Settings",
    href: "/super-admin/settings",
    icon: Setting2,
  },
  {
    label: "Logout",
    href: "",
    icon: LogoutCurve,
  },
];
