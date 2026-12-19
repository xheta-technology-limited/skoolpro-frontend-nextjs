import type { AcademicTerm } from "@/features/lesson-plans/types/api/academic-term";

/** Today's date as `YYYY-MM-DD`, to compare against a term's date range. */
const todayISO = () => new Date().toISOString().slice(0, 10);

/**
 * Which term the picker starts on when `/me/teaching` has none. The backend
 * only names a term when today falls inside it, so between terms the default
 * is the one containing today, else the next upcoming one, else the term
 * flagged current, else the last one.
 */
export function pickDefaultTerm(
  terms: AcademicTerm[]
): AcademicTerm | undefined {
  if (terms.length === 0) return undefined;

  const today = todayISO();
  const sorted = [...terms].sort((a, b) =>
    a.starts_on.localeCompare(b.starts_on)
  );
  const day = (value: string) => value.slice(0, 10);

  return (
    sorted.find(
      (term) => day(term.starts_on) <= today && today <= day(term.ends_on)
    ) ??
    sorted.find((term) => day(term.starts_on) > today) ??
    sorted.find((term) => term.status === "current") ??
    sorted[sorted.length - 1]
  );
}
