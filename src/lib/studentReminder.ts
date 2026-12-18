import { activityDay } from "@/lib/studyActivityMetrics";

export type ReminderChapter = { subjectId: string; subject: string; chapter: string; progress: number; courseId?: string };
export type StudentReminder = {
  kind: "setup" | "exam" | "quiz" | "session" | "start" | "resume" | "progress" | "complete";
  title: string; badge: string; message: string; action: string; href: string;
  target: ReminderChapter | null;
};
type ReminderActivity = { subjectSlug: string; chapterName: string | null; kind: string; score: number | null; completedAt: Date };
type ReminderInput = {
  chapters: ReminderChapter[];
  activities: ReminderActivity[];
  exam: { titre: string; date: Date } | null;
  sessions: { titre: string; debut: Date; chapter?: string }[];
  now?: Date;
};
const dayDifference = (later: Date, earlier: Date) => Math.round((Date.parse(`${activityDay(later)}T00:00:00Z`) - Date.parse(`${activityDay(earlier)}T00:00:00Z`)) / 86400000);
const courseHref = (chapter: ReminderChapter) => chapter.courseId ? `/library?course=${encodeURIComponent(chapter.courseId)}` : `/subjects?subject=${encodeURIComponent(chapter.subjectId)}`;

export function studentReminder({ chapters, activities, exam, sessions, now = new Date() }: ReminderInput): StudentReminder {
  if (!chapters.length) return { kind: "setup", title: "Personnalisez votre espace", badge: "Votre parcours", message: "Choisissez votre année et votre parcours pour retrouver vos matières et vos prochaines révisions.", action: "Choisir mon parcours", href: "/onboarding", target: null };
  const currentIds = new Set(chapters.map(chapter => chapter.subjectId));
  const history = activities.filter(activity => currentIds.has(activity.subjectSlug) && activity.completedAt <= now).sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
  const lastWorked = (chapter: ReminderChapter) => history.find(activity => activity.subjectSlug === chapter.subjectId && (activity.chapterName === chapter.chapter || activity.kind === "quiz"))?.completedAt.getTime() ?? 0;
  const ranked = [...chapters].sort((a, b) => a.progress - b.progress || lastWorked(a) - lastWorked(b));
  const remaining = ranked.filter(chapter => chapter.progress < 100);
  if (exam && exam.date >= now && dayDifference(exam.date, now) <= 7) {
    const candidates = remaining.filter(chapter => chapter.subject === exam.titre);
    const target = candidates[0] ?? ranked.find(chapter => chapter.subject === exam.titre);
    if (target) {
      const days = dayDifference(exam.date, now);
      return { kind: "exam", title: "Préparez votre prochain examen", badge: days === 0 ? "Aujourd’hui" : `Examen dans ${days} jour(s)`,
        message: `${exam.titre} : examen ${days === 0 ? "aujourd’hui" : `dans ${days} jour(s)`}. ${candidates.length ? `Travaillez « ${target.chapter} » (${target.progress} % de progression), parmi les chapitres les moins avancés de cette matière.` : "Vos chapitres ont atteint 100 % de progression. Faites une révision de consolidation avant l’épreuve."}`,
        action: candidates.length ? "Réviser ce chapitre" : "Revoir cette matière", href: courseHref(target), target };
    }
  }
  // Use the latest quiz per subject, never a failure superseded by a better attempt.
  const latestQuizzes = history.filter((activity, index, all) => activity.kind === "quiz" && all.findIndex(other => other.kind === "quiz" && other.subjectSlug === activity.subjectSlug && (other.chapterName === null || other.chapterName === activity.chapterName)) === index);
  const weakQuiz = latestQuizzes.find(activity => activity.score !== null && activity.score < 55 && dayDifference(now, activity.completedAt) <= 7);
  if (weakQuiz) {
    const target = ranked.find(chapter => chapter.subjectId === weakQuiz.subjectSlug && (!weakQuiz.chapterName || chapter.chapter === weakQuiz.chapterName)) ?? ranked.find(chapter => chapter.subjectId === weakQuiz.subjectSlug)!;
    return { kind: "quiz", title: "Consolidez les notions du dernier quiz", badge: "À retravailler", message: `Votre dernier quiz en ${target.subject} a obtenu ${weakQuiz.score} % de bonnes réponses. Revoyez « ${target.chapter} », puis réessayez le quiz. Votre progression déjà acquise reste conservée.`, action: "Revoir les notions", href: courseHref(target), target };
  }
  const todaySessions = sessions.filter(session => activityDay(session.debut) === activityDay(now) && chapters.some(chapter => chapter.subject === session.titre)).sort((a, b) => a.debut.getTime() - b.debut.getTime());
  const session = todaySessions.find(session => session.debut >= now) ?? todaySessions[0];
  if (session) {
    const target = ranked.find(chapter => chapter.subject === session.titre && chapter.chapter === session.chapter) ?? ranked.find(chapter => chapter.subject === session.titre)!;
    const time = session.debut.toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });
    return { kind: "session", title: "Votre séance du jour", badge: "Au programme", message: `${session.titre} · ${session.chapter ?? "Révision générale"} : séance prévue à ${time}${session.chapter === target.chapter ? `, chapitre à ${target.progress} % de progression` : ""}. Validez-la dans le planning après votre travail.`, action: "Voir ma séance", href: "/calendar", target };
  }
  if (!remaining.length) return { kind: "complete", title: "Votre parcours est entièrement parcouru", badge: "Consolidation", message: "Tous vos chapitres ont atteint 100 % de progression. Entretenez vos acquis avec un quiz ; votre dernier résultat permettra d’ajuster le prochain rappel.", action: "M’entraîner", href: "/quiz", target: null };
  const target = remaining[0];
  const idleDays = history[0] ? dayDifference(now, history[0].completedAt) : 0;
  if (idleDays >= 3) return { kind: "resume", title: "Reprenez votre rythme de révision", badge: "Reprise", message: `Votre dernière activité sur ce parcours remonte à ${idleDays} jours. Reprenez avec « ${target.chapter} » en ${target.subject} (${target.progress} % de progression).`, action: "Reprendre ce chapitre", href: courseHref(target), target };
  if (!history.length && chapters.every(chapter => chapter.progress === 0)) return { kind: "start", title: "Commencez votre première révision", badge: "Premier pas", message: `Votre parcours est prêt. Commencez par « ${target.chapter} » en ${target.subject}, puis validez la fiche après l’avoir travaillée.`, action: "Commencer ce chapitre", href: courseHref(target), target };
  const todayCount = history.filter(activity => activityDay(activity.completedAt) === activityDay(now)).length;
  return { kind: "progress", title: todayCount ? "Poursuivez votre progression" : "Votre prochaine révision", badge: todayCount ? `${todayCount} activité(s) aujourd’hui` : "À votre rythme", message: `${todayCount ? "Votre travail du jour est enregistré. " : ""}Prochaine piste : « ${target.chapter} » en ${target.subject} (${target.progress} % de progression), parmi les chapitres les moins avancés de votre parcours.`, action: "Réviser ce chapitre", href: courseHref(target), target };
}
