import { activityDay, studyActivityMetrics } from "@/lib/studyActivityMetrics";

export type AchievementActivity = { kind: string; subjectSlug: string; chapterName: string | null; quizResults?: unknown; score: number | null; durationMinutes: number; points: number; completedAt: Date };
export type StudentBadge = { id: string; label: string; icon: string; earned: boolean; earnedAt: string | null; description: string; progress: number; target: number; unit: string };
export type BadgeSubject = { id: string; name: string; chapters: string[] };

export function studentAchievements(activities: AchievementActivity[], subjects: BadgeSubject[], now = new Date()): StudentBadge[] {
  const history = activities.filter(activity => activity.completedAt <= now && ["course", "session", "quiz", "flashcard"].includes(activity.kind)).sort((a, b) => a.completedAt.getTime() - b.completedAt.getTime());
  const sessions = history.filter(activity => activity.kind === "session");
  const perfect = history.find(activity => activity.kind === "quiz" && activity.score === 100);
  let minutes = 0, hoursDate: string | null = null;
  for (const session of sessions) { minutes += Math.max(0, session.durationMinutes); if (minutes >= 600 && !hoursDate) hoursDate = session.completedAt.toISOString(); }
  const streakDates = new Map<number, string>();
  let lastDay: number | null = null, run = 0;
  for (const activity of history) {
    const day = Date.parse(`${activityDay(activity.completedAt)}T00:00:00Z`) / 86400000;
    if (day === lastDay) continue;
    run = lastDay !== null && day === lastDay + 1 ? run + 1 : 1;
    lastDay = day;
    for (const goal of [7, 14]) if (run >= goal && !streakDates.has(goal)) streakDates.set(goal, activity.completedAt.toISOString());
  }
  const bestStreak = studyActivityMetrics(history, now).bestStreak;
  const passed = new Map<string, Set<string>>();
  let subjectBadge: { name: string; at: string } | null = null;
  let bestCoverage = 0;
  for (const activity of history) {
    if (activity.kind !== "quiz") continue;
    const subject = subjects.find(subject => subject.id === activity.subjectSlug);
    if (!subject?.chapters.length) continue;
    const proofs: { chapter: string; score: number }[] = [];
    if (Array.isArray(activity.quizResults)) for (const result of activity.quizResults) {
      if (result && typeof result === "object" && typeof result.chapter === "string" && typeof result.score === "number") proofs.push({ chapter: result.chapter, score: result.score });
    }
    // Old chapter-specific attempts are usable. Old aggregate scores alone cannot prove coverage.
    if (activity.chapterName && activity.score === 100) proofs.push({ chapter: activity.chapterName, score: 100 });
    const covered = passed.get(subject.id) ?? new Set<string>();
    for (const proof of proofs) if (proof.score === 100 && subject.chapters.includes(proof.chapter)) covered.add(proof.chapter);
    passed.set(subject.id, covered);
    const target = new Set(subject.chapters).size;
    bestCoverage = Math.max(bestCoverage, Math.round(100 * covered.size / target));
    if (!subjectBadge && covered.size === target) subjectBadge = { name: subject.name, at: activity.completedAt.toISOString() };
  }
  const badge = (id: string, label: string, icon: string, description: string, progress: number, target: number, unit: string, earnedAt: string | null): StudentBadge => ({ id, label, icon, description, progress: Math.min(progress, target), target, unit, earned: earnedAt !== null, earnedAt });
  return [
    badge("first-session", "Première séance", "🎯", "Terminer et valider une première séance de révision.", sessions.length, 1, "séance", sessions[0]?.completedAt.toISOString() ?? null),
    badge("streak-7", "7 jours consécutifs", "🔥", "Valider au moins une activité pendant 7 jours consécutifs. Le badge reste acquis ensuite.", bestStreak, 7, "jours", streakDates.get(7) ?? null),
    badge("perfect-quiz", "Quiz parfait", "⭐", "Terminer un quiz avec 100 % de bonnes réponses, calculées par le serveur.", perfect ? 1 : 0, 1, "quiz à 100 %", perfect?.completedAt.toISOString() ?? null),
    badge("study-10-hours", "10 heures révisées", "⏱️", "Cumuler 10 heures de séances validées. La durée est celle prévue pour les séances, pas un chronométrage automatique.", minutes, 600, "minutes", hoursDate),
    badge("streak-14", "14 jours consécutifs", "💎", "Valider au moins une activité pendant 14 jours consécutifs. Le badge reste acquis ensuite.", bestStreak, 14, "jours", streakDates.get(14) ?? null),
    badge("subject-complete", "Matière validée", "🏆", subjectBadge ? `Quiz réussis à 100 % sur tous les chapitres de : ${subjectBadge.name}.` : "Obtenir 100 % aux quiz couvrant tous les chapitres d’une matière. Lire les fiches ne suffit pas.", bestCoverage, 100, "% de chapitres validés par quiz", subjectBadge?.at ?? null),
  ];
}
