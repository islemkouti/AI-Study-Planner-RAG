export type StudyPlanEvent = {
  id: number | string;
  day: number;
  start: number;
  duration: number;
  subject: string;
  chapter: string;
  type: string;
  color: string;
  description?: string;
  priority?: string;
  sourceLinks?: string[];
};

export const STUDY_PLAN_KEY = "studyPlan";

export function saveStudyPlan(events: StudyPlanEvent[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STUDY_PLAN_KEY, JSON.stringify(events));
  window.dispatchEvent(new Event("study-plan-updated"));
}

export function readStudyPlan(): StudyPlanEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STUDY_PLAN_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((event): event is StudyPlanEvent =>
      event && typeof event === "object" && Number.isInteger(event.day) &&
      event.day >= 1 && event.day <= 7 && typeof event.start === "number" &&
      typeof event.duration === "number" && typeof event.subject === "string" &&
      typeof event.chapter === "string" && typeof event.type === "string" &&
      typeof event.color === "string",
    );
  } catch {
    return [];
  }
}
