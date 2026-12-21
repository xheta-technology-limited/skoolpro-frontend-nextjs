import { redirect } from "next/navigation";

// /teacher/lesson-planning has no content of its own — the Mine and Shared
// tabs are separate routes, so land on the first one.
export default function LessonPlanningPage() {
  redirect("/teacher/lesson-planning/mine");
}
