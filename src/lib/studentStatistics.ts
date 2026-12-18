import { activityDay } from "@/lib/studyActivityMetrics";
import type { AchievementActivity } from "@/lib/studentAchievements";

export type StatisticsPeriod = "semaine" | "mois" | "total";
export type StatisticsReport = {
  hours: number; sessions: number; quizCount: number; averageQuiz: number | null;
  timeline: { date: string; points: number }[];
  hoursBySubject: { subject: string; hours: number; color: string }[];
  quizHistory: { date: string; score: number }[];
};
export function studentStatistics(activities: AchievementActivity[], subjects: { id: string; name: string; color: string }[], now = new Date()): Record<StatisticsPeriod, StatisticsReport> {
  const history = activities.filter(activity => activity.completedAt <= now).sort((a, b) => a.completedAt.getTime() - b.completedAt.getTime());
  const today = Date.parse(`${activityDay(now)}T00:00:00Z`) / 86400000;
  const reports = {} as Record<StatisticsPeriod, StatisticsReport>;
  for (const period of ["semaine", "mois", "total"] as const) {
    const start = period === "total" ? -Infinity : today - (period === "semaine" ? 6 : 29);
    const filtered = history.filter(activity => Date.parse(`${activityDay(activity.completedAt)}T00:00:00Z`) / 86400000 >= start);
    const sessions = filtered.filter(activity => activity.kind === "session");
    const quizzes = filtered.filter(activity => activity.kind === "quiz" && activity.score !== null);
    const daily = new Map<string, number>();
    let runningPoints = history.filter(activity => Date.parse(`${activityDay(activity.completedAt)}T00:00:00Z`) / 86400000 < start).reduce((sum, activity) => sum + activity.points, 0);
    for (const activity of filtered) daily.set(activityDay(activity.completedAt), (daily.get(activityDay(activity.completedAt)) ?? 0) + activity.points);
    if (daily.size && period !== "total") {
      for (let day = start; day <= today; day++) {
        const date = new Date(day * 86400000).toISOString().slice(0, 10);
        if (!daily.has(date)) daily.set(date, 0);
      }
    }
    const minutes = new Map<string, number>();
    for (const session of sessions) minutes.set(session.subjectSlug, (minutes.get(session.subjectSlug) ?? 0) + Math.max(0, session.durationMinutes));
    reports[period] = {
      hours: Math.round(sessions.reduce((sum, activity) => sum + Math.max(0, activity.durationMinutes), 0) / 6) / 10,
      sessions: sessions.length,
      quizCount: quizzes.length,
      averageQuiz: quizzes.length ? Math.round(quizzes.reduce((sum, activity) => sum + activity.score!, 0) / quizzes.length) : null,
      timeline: [...daily].sort(([first], [second]) => first.localeCompare(second))
        .map(([date, points]) => { runningPoints += points; return { date, points: runningPoints }; }),
      hoursBySubject: [...minutes].map(([id, minutes]) => ({ subject: subjects.find(subject => subject.id === id)?.name ?? "Ancien parcours", hours: Math.round(minutes / 6) / 10, color: subjects.find(subject => subject.id === id)?.color ?? "#4F46E5" })),
      quizHistory: quizzes.slice(-20).map(activity => ({ date: activity.completedAt.toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }), score: activity.score! })),
    };
  }
  return reports;
}
