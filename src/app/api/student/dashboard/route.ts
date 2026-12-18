import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subjectsForProfile, chaptersForProfile, subjectTitles, ALL_SUBJECTS, ALL_CHAPTERS } from "@/lib/studyProfiles";
import { studentAchievements } from "@/lib/studentAchievements";
import { studentStatistics } from "@/lib/studentStatistics";
import { activityDay, ACTIVITY_TIME_ZONE, studyActivityMetrics, type DashboardData } from "@/lib/studyActivityMetrics";
import { studentReminder } from "@/lib/studentReminder";
import { COURSES } from "@/lib/courses";
import { courseDocumentKey } from "@/lib/revisionDocuments";

export async function GET() {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  const now = new Date();
  const subjects = subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty);
  const titles = subjectTitles(subjects);
  const chapters = chaptersForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty);
  const [activities, records, sessions, exam, removedDocuments] = await prisma.$transaction([
    prisma.studyActivity.findMany({ where: { userId: user.id }, orderBy: { completedAt: "desc" } }),
    prisma.chapterProgress.findMany({ where: { userId: user.id, chapter: { active: true, subject: { active: true, slug: { in: subjects.map(subject => subject.id) } } } }, include: { chapter: { include: { subject: true } } } }),
    prisma.studySession.findMany({ where: { userId: user.id, status: "PLANIFIEE", titre: { in: [...titles.keys()] }, debut: { gte: new Date(now.getTime() - 2 * 86400000), lte: new Date(now.getTime() + 2 * 86400000) } }, orderBy: { debut: "asc" } }),
    prisma.exam.findFirst({ where: { userId: user.id, titre: { in: [...titles.keys()] }, date: { gte: now } }, orderBy: { date: "asc" } }),
    prisma.revisionDocumentRemoval.findMany({ where: { key: { startsWith: "course:" } }, select: { key: true } }),
  ], { isolationLevel: "RepeatableRead" });
  const removedCourseKeys = new Set(removedDocuments.map(document => document.key));
  const list = subjects.flatMap(subject => (chapters[subject.id] ?? []).map(chapter => ({ subjectId: subject.id, subject: subject.name, chapter: chapter.name,
    courseId: COURSES.find(course => course.subjectId === subject.id && course.chapter === chapter.name && !removedCourseKeys.has(courseDocumentKey(course.id)))?.id,
    progress: records.find(record => record.chapter.subject.slug === subject.id && record.chapter.nom === chapter.name)?.progression ?? 0 })));
  const categories = [
    { name: "Avancés (70 % et plus)", count: list.filter(chapter => chapter.progress >= 70).length, color: "#22C55E" },
    { name: "En cours", count: list.filter(chapter => chapter.progress > 0 && chapter.progress < 70).length, color: "#F59E0B" },
    { name: "À commencer", count: list.filter(chapter => chapter.progress === 0).length, color: "#94A3B8" },
  ];
  const result: DashboardData = { ...studyActivityMetrics(activities, now),
    badges: studentAchievements(activities, ALL_SUBJECTS.map(subject => ({ id: subject.id, name: subject.name, chapters: (ALL_CHAPTERS[subject.id] ?? []).map(chapter => chapter.name) })), now),
    statistics: studentStatistics(activities, ALL_SUBJECTS, now),
    reminder: studentReminder({ chapters: list, activities, exam, sessions: sessions.map(session => {
      let chapter: string | undefined;
      try { chapter = JSON.parse(session.notes ?? "{}").chapter; } catch { /* Legacy notes. */ }
      return { titre: titles.get(session.titre)?.name ?? session.titre, debut: session.debut, chapter };
    }), now }),
    progressPercent: list.length ? Math.round(10 * list.reduce((sum, chapter) => sum + chapter.progress, 0) / list.length) / 10 : 0,
    totalChapters: list.length, startedChapters: list.filter(chapter => chapter.progress > 0).length,
    readiness: categories.map(category => ({ ...category, value: list.length ? Math.round(100 * category.count / list.length) : 0 })),
    recommendation: [...list].filter(chapter => chapter.progress < 100).sort((a, b) => a.progress - b.progress)[0] ?? null,
    completedCourses: activities.filter(activity => activity.kind === "course").map(activity => activity.sourceKey.slice("course:".length)),
    nextExam: exam ? { title: titles.get(exam.titre)?.name ?? exam.titre, date: exam.date.toISOString(), days: Math.max(0, Math.round((Date.parse(`${activityDay(exam.date)}T00:00:00Z`) - Date.parse(`${activityDay(now)}T00:00:00Z`)) / 86400000)) } : null,
    todaySessions: sessions.filter(session => activityDay(session.debut) === activityDay(now)).map(session => {
      let details: { chapter?: string; type?: string; color?: string } = {};
      try { details = JSON.parse(session.notes ?? "{}"); } catch { /* Legacy notes. */ }
      const subject = titles.get(session.titre);
      return { id: session.id, subject: subject?.name ?? session.titre, chapter: details.chapter ?? "Révision générale", time: session.debut.toLocaleTimeString("fr-FR", { timeZone: ACTIVITY_TIME_ZONE, hour: "2-digit", minute: "2-digit" }), duration: `${Math.round((session.fin.getTime() - session.debut.getTime()) / 60000)} min`, type: details.type ?? "révision", color: subject?.color ?? "#4F46E5" };
    }),
    recent: activities.slice(0, 6).map(activity => ({ id: activity.id, kind: activity.kind, subject: subjects.find(subject => subject.id === activity.subjectSlug)?.name ?? "Ancien parcours", chapter: activity.chapterName, points: activity.points, date: activity.completedAt.toISOString() })),
  };
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
