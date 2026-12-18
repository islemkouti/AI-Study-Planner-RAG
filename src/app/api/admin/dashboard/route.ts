import { recentStudentActivity, studentActivitySelect, studentActivityStatus } from "@/lib/studentActivityStatus";
import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { AdminDashboardData } from "@/lib/adminDashboard";
import { loadAdminIndicators } from "@/lib/adminIndicators";
import { ALL_CHAPTERS, ALL_SUBJECTS, hasStudyLevel, subjectsForProfile } from "@/lib/studyProfiles";
import { studentAchievements, type AchievementActivity } from "@/lib/studentAchievements";
import { adminStudentPath, studentPathSelect } from "@/lib/adminStudentPath";

export async function GET() {
  try {
    const user = await readSession();
    if (!user) return NextResponse.json({ error: "Veuillez vous connecter." }, { status: 401 });
    if (user.role !== "ADMIN") return NextResponse.json({ error: "Accès réservé aux administrateurs." }, { status: 403 });

    const now = new Date();
    const activityStart = new Date(now.getTime() - 30 * 86_400_000);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const chartStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 6, 1));
    const [students, newStudents, subjects, inactiveSubjects, resources, newResources, quizzes, newQuizzes, registrations, groups, recent, activeSubjects, activeStudents, quizActivity, activities] = await prisma.$transaction([
      prisma.user.count({ where: { role: "ETUDIANT" } }),
      prisma.user.count({ where: { role: "ETUDIANT", createdAt: { gte: monthStart } } }),
      prisma.subject.count({ where: { active: true } }),
      prisma.subject.count({ where: { active: false } }),
      prisma.resource.count({ where: { active: true } }),
      prisma.resource.count({ where: { active: true, createdAt: { gte: monthStart } } }),
      prisma.quiz.count({ where: { active: true, generatedForId: null, audienceKey: { not: null }, subject: { active: true }, chapter: { active: true } } }),
      prisma.quiz.count({ where: { active: true, generatedForId: null, audienceKey: { not: null }, subject: { active: true }, chapter: { active: true }, createdAt: { gte: monthStart } } }),
      prisma.user.findMany({ where: { role: "ETUDIANT", createdAt: { gte: chartStart } }, select: { createdAt: true } }),
      prisma.user.findMany({
        where: { role: "ETUDIANT" },
        select: {
          studyProfile: true, studyYear: true, bacTrack: true,
          bacObtained: true, bacAverage: true, bacScore: true,
          filiere: { select: { slug: true } },
        },
      }),
      prisma.user.findMany({ where: { role: "ETUDIANT" }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 5, select: { id: true, nom: true, email: true, ...studentPathSelect, ...studentActivitySelect } }),
      prisma.subject.findMany({ where: { active: true }, select: { slug: true, nom: true } }),
      prisma.user.count({ where: { role: "ETUDIANT", ...recentStudentActivity(now) } }),
      prisma.studyActivity.aggregate({
        where: { kind: "quiz", user: { role: "ETUDIANT" }, completedAt: { gte: activityStart, lte: now } },
        _count: { _all: true },
        _avg: { score: true },
      }),
      prisma.studyActivity.findMany({
        where: { user: { role: "ETUDIANT" }, completedAt: { lte: now } },
        select: { userId: true, kind: true, subjectSlug: true, chapterName: true, quizResults: true, score: true, durationMinutes: true, points: true, completedAt: true },
      }),
    ], { isolationLevel: "RepeatableRead" });

    const subjectCounts = new Map<string, number>();
    for (const group of groups) {
      const specialty = group.filiere?.slug;
      if (!hasStudyLevel({ ...group, specialty })) continue;
      const slugs = new Set(subjectsForProfile(group.studyProfile, group.studyYear, group.bacTrack, specialty).map(subject => subject.id));
      for (const slug of slugs) subjectCounts.set(slug, (subjectCounts.get(slug) ?? 0) + 1);
    }
    const studentsBySubject = activeSubjects
      .filter(subject => subjectCounts.has(subject.slug))
      .map(subject => ({ name: subject.nom, count: subjectCounts.get(subject.slug) ?? 0 }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));

    const months = Array.from({ length: 7 }, (_, index) => {
      const start = new Date(Date.UTC(chartStart.getUTCFullYear(), chartStart.getUTCMonth() + index, 1));
      const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
      return { mois: start.toLocaleDateString("fr-FR", { month: "short", year: "2-digit", timeZone: "UTC" }), inscrits: registrations.filter(item => item.createdAt >= start && item.createdAt < end).length };
    });
    const categories = [
      { key: "ingenieur", name: "Cycle ingénieur", color: "#4F46E5" },
      { key: "bac", name: "Baccalauréat", color: "#14B8A6" },
      { key: "other", name: "Non renseigné / autre", color: "#94A3B8" },
    ];
    const profiles = categories.map(category => {
      const count = groups.filter(group => category.key === "other" ? !["ingenieur", "bac"].includes(group.studyProfile ?? "") : group.studyProfile === category.key).length;
      return { name: category.name, color: category.color, count, value: students ? Math.round(count * 1000 / students) / 10 : 0 };
    });
    const activitiesByStudent = new Map<number, AchievementActivity[]>();
    let validatedSessions = 0;
    let studyMinutes = 0;
    for (const activity of activities) {
      const history = activitiesByStudent.get(activity.userId) ?? [];
      history.push(activity);
      activitiesByStudent.set(activity.userId, history);
      if (activity.kind === "session" && activity.completedAt >= activityStart) {
        validatedSessions++;
        studyMinutes += Math.max(0, activity.durationMinutes);
      }
    }
    const badgeSubjects = ALL_SUBJECTS.map(subject => ({
      id: subject.id, name: subject.name,
      chapters: (ALL_CHAPTERS[subject.id] ?? []).map(chapter => chapter.name),
    }));
    const badges = studentAchievements([], badgeSubjects, now).map(({ id, label, icon }) => ({ id, label, icon, count: 0 }));
    const badgeById = new Map(badges.map(badge => [badge.id, badge]));
    let badgeRecipients = 0;
    for (const history of activitiesByStudent.values()) {
      const earned = studentAchievements(history, badgeSubjects, now).filter(badge => badge.earned);
      if (earned.length) badgeRecipients++;
      for (const badge of earned) badgeById.get(badge.id)!.count++;
    }

    const result: AdminDashboardData = {
      updatedAt: now.toISOString(),
      learning: { activeStudents, completedQuizzes: quizActivity._count._all, averageScore: quizActivity._avg.score, validatedSessions, studyMinutes, badgeRecipients, badges },
      studentsBySubject,
      indicators: await loadAdminIndicators(user.id, now),
      totals: { students, newStudents, subjects, inactiveSubjects, resources, newResources, quizzes, newQuizzes }, months, profiles,
      recentUsers: recent.map(student => ({ id: student.id, name: student.nom, email: student.email, level: adminStudentPath(student).level, joined: student.createdAt.toISOString(), status: studentActivityStatus(student, now).status })),
    };
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin dashboard failed", error);
    return NextResponse.json({ error: "Impossible de charger le tableau de bord. Veuillez réessayer." }, { status: 500 });
  }
}
