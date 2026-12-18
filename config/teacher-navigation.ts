import {
  Home,
  UserEdit,
  Book,
  Book1,
  Setting2,
  type Icon,
  LogoutCurve,
  UserOctagon,
  ProfileTick,
  Math,
  ClipboardText,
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
    href: "/teacher/dashboard",
    icon: Home,
  },
  {
    label: "My Class",
    href: "/teacher/my-class",
    icon: UserEdit,
    children: [
      {
        label: "Staff Management",
        href: "/teacher/user-management/staff-management",
        icon: UserOctagon,
      },
      {
        label: "Role Management",
        href: "/teacher/user-management/role-management/roles",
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
            href: "/teacher/user-management/role-management/roles",
            icon: null,
            keywords: ["roles", "role list", "create role", "clone role"],
          },
          {
            label: "Permission Catalog",
            href: "/teacher/user-management/role-management/permission-catalog",
            icon: null,
            keywords: ["permissions", "catalog"],
          },
          {
            label: "Restrictions (People)",
            href: "/teacher/user-management/role-management/restriction/people",
            icon: null,
            keywords: ["restrictions", "people", "user restriction"],
          },
          {
            label: "Restrictions (Roles)",
            href: "/teacher/user-management/role-management/restriction/roles",
            icon: null,
            keywords: ["restrictions", "role restriction"],
          },
        ],
      },
    ],
  },
  {
    label: "Attendance",
    href: "/teacher/attendance",
    icon: ProfileTick,
  },
  {
    label: "Lesson planning",
    href: "/teacher/lesson-planning",
    icon: Book1,
  },

  {
    label: "Lesson Resources",
    href: "/teacher/lesson-resources",
    icon: Book1,
    keywords: [
      "resources",
      "learning resources",
      "lesson resources",
      "materials",
      "files",
    ],
    children: [
      {
        label: "Add resource",
        href: "/teacher/lesson-resources?modal=add-resource",
        icon: null,
        keywords: ["add resource", "new resource", "upload resource"],
      },
    ],
  },
  {
    label: "Term Planning",
    href: "/teacher/term-planning",
    icon: Book,
    children: [
      {
        label: "Classes structure",
        href: "/teacher/structure-and-curriculum/structure?tab=classes",
        icon: null,
      },
      {
        label: "Add class",
        href: "/teacher/structure-and-curriculum/structure?tab=classes&add-class=true",
        icon: null,
      },
      {
        label: "Add subject",
        href: "/teacher/structure-and-curriculum/curriculum?tab=subjects&add-subject=true",
        icon: null,
      },
      {
        label: "Class subjects",
        href: "/teacher/structure-and-curriculum/curriculum?tab=class-subjects",
        icon: null,
      },
      {
        label: "All subjects",
        href: "/teacher/structure-and-curriculum/curriculum?tab=subjects",
        icon: null,
      },
    ],
  },
  {
    label: "Grading & Comments",
    href: "/teacher/grading-and-comments",
    icon: Math,
    keywords: ["curricula", "curriculum", "syllabus", "syllabi"],
  },

  {
    label: "My Documents",
    href: "/teacher/my-documents",
    icon: ClipboardText,
  },
  {
    label: "Profile & Settings",
    href: "/teacher/profile-and-settings",
    icon: Setting2,
  },
  {
    label: "Logout",
    href: "",
    icon: LogoutCurve,
  },
];
