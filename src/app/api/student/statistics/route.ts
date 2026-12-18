import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { studentAchievements } from "@/lib/studentAchievements";
import { studentStatistics } from "@/lib/studentStatistics";
import { studyActivityMetrics } from "@/lib/studyActivityMetrics";
import { ALL_SUBJECTS, ALL_CHAPTERS } from "@/lib/studyProfiles";

export async function GET() {
  try {
    const user = await readSession();
    if (user?.role !== "ETUDIANT") {
      return NextResponse.json({ error: "Connectez-vous à votre espace étudiant." }, { status: 401 });
    }

    const now = new Date();
    const activities = await prisma.studyActivity.findMany({
      where: { userId: user.id, completedAt: { lte: now } },
    });
    const { currentStreak, bestStreak } = studyActivityMetrics(activities, now);
    const subjects = ALL_SUBJECTS.map(subject => ({
      ...subject,
      chapters: (ALL_CHAPTERS[subject.id] ?? []).map(chapter => chapter.name),
    }));
    return NextResponse.json({
      currentStreak,
      bestStreak,
      badges: studentAchievements(activities, subjects, now),
      statistics: studentStatistics(activities, subjects, now),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Student statistics failed", error);
    return NextResponse.json({ error: "Impossible de charger vos statistiques. Réessayez." }, { status: 500 });
  }
}
