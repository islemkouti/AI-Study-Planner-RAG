export const ACTIVITY_TIME_ZONE = "Europe/Paris";
export function activityDay(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ACTIVITY_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
export function studyActivityMetrics(activities: { kind: string; points: number; durationMinutes: number; score: number | null; completedAt: Date }[], now = new Date()) {
  activities = activities.filter(activity => activity.completedAt <= now);
  const days = [...new Set(activities.map(activity => dayNumber(activityDay(activity.completedAt))))].sort((a, b) => a - b);
  let bestStreak = 0, run = 0;
  days.forEach((day, index) => { run = index > 0 && day === days[index - 1] + 1 ? run + 1 : 1; bestStreak = Math.max(bestStreak, run); });
  const today = dayNumber(activityDay(now));
  let currentStreak = 0;
  if (days.length && days[days.length - 1] >= today - 1) {
    let cursor = days[days.length - 1];
    const active = new Set(days);
    while (active.has(cursor)) { currentStreak++; cursor--; }
  }
  const xp = activities.reduce((sum, activity) => sum + activity.points, 0);
  return { xp, level: 1 + Math.floor(xp / 100), levelProgress: xp % 100, currentStreak, bestStreak,
    activitiesToday: activities.filter(activity => activityDay(activity.completedAt) === activityDay(now)).length,
    courses: activities.filter(activity => activity.kind === "course").length,
    quizzes: activities.filter(activity => activity.kind === "quiz").length,
    flashcards: activities.filter(activity => activity.kind === "flashcard").length,
    sessions: activities.filter(activity => activity.kind === "session").length,
    minutes: activities.reduce((sum, activity) => sum + activity.durationMinutes, 0),
    lastQuizScore: [...activities].filter(activity => activity.kind === "quiz").sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())[0]?.score ?? null };
}
export type DashboardData = ReturnType<typeof studyActivityMetrics> & {
  badges: import("@/lib/studentAchievements").StudentBadge[];
  statistics: Record<import("@/lib/studentStatistics").StatisticsPeriod, import("@/lib/studentStatistics").StatisticsReport>;
  reminder: import("@/lib/studentReminder").StudentReminder;
  progressPercent: number;
  totalChapters: number;
  startedChapters: number;
  readiness: { name: string; value: number; count: number; color: string }[];
  recommendation: { subject: string; chapter: string; progress: number } | null;
  completedCourses: string[];
  nextExam: { title: string; date: string; days: number } | null;
  todaySessions: { id: number; subject: string; chapter: string; time: string; duration: string; type: string; color: string }[];
  recent: { id: number; kind: string; subject: string; chapter: string | null; points: number; date: string }[];
};
