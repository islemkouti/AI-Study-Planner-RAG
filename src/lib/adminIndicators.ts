import type { AdminIndicators } from "@/lib/adminDashboard";
import { prisma } from "@/lib/prisma";

const DAY = 86_400_000;
const percentage = (count: number, total: number) => total ? count * 100 / total : null;

export async function loadAdminIndicators(adminId: number, now: Date): Promise<AdminIndicators> {
  const since = (days: number) => new Date(now.getTime() - days * DAY);
  const week = { gte: since(7), lt: now };
  const student = { role: "ETUDIANT" } as const;
  const aiWindow = { type: "chat", createdAt: week, user: student };
  const aiByStatus = prisma.aIUsage.groupBy({
    by: ["status"],
    where: aiWindow,
    _count: { _all: true },
  });

  const [ai, aiUsers, staleMessages, popularSubjects] =
    await prisma.$transaction([
      aiByStatus,
      prisma.aIUsage.groupBy({ by: ["userId"], orderBy: { userId: "asc" }, where: aiWindow }),
      prisma.studentMessage.count({
        where: { recipientId: adminId, sender: student, readAt: null, createdAt: { lt: since(2) } },
      }),
      prisma.$queryRaw<AdminIndicators["popularSubjects"]>`
        SELECT s.id, s.nom AS name, COUNT(*)::int AS count
        FROM "SubjectEnrollment" e
        JOIN "Subject" s ON s.id = e."subjectId"
        JOIN "User" u ON u.id = e."userId"
        WHERE s.active AND u.role = 'ETUDIANT' AND e."createdAt" >= ${since(30)} AND e."createdAt" < ${now}
        GROUP BY s.id
        ORDER BY count DESC, s.nom, s.id
        LIMIT 5
      `,
    ], { isolationLevel: "RepeatableRead" });

  return {
    aiStudents: aiUsers.length,
    aiFailureRate: percentage(ai.find(item => item.status === "error")?._count._all ?? 0,
      ai.reduce((total, item) => total + item._count._all, 0)),
    staleMessages,
    popularSubjects,
  };
}
