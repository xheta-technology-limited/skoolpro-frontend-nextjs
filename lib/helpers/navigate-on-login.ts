type Role = "super-admin" | "teacher";

const roleRoutes: Record<Role, string> = {
  "super-admin": "/super-admin/school-onboarding/school-record", //TODO: change this to dashboard
  teacher: "/teacher/dashboard",
};

type RouterLike = {
  replace: (href: string) => void;
};

export function navigateOnLogin(role: string, router: RouterLike) {
  const route = roleRoutes[role as Role];

  if (!route) return;

  router.replace(route);
}
