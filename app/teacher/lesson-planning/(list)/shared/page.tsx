import LessonPlansView from "../../_components/lesson-plans-view";

/** Shared tab: the plans shared with the caller. */
export default function Page() {
  return <LessonPlansView mine={false} />;
}
