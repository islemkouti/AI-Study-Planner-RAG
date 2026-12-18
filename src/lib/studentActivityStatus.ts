import type { Prisma } from "@prisma/client";

const ACTIVE_WINDOW_MS = 7 * 86_400_000;

export function recentStudentActivity(now: Date): Prisma.UserWhereInput {
  const window = { gte: new Date(now.getTime() - ACTIVE_WINDOW_MS), lte: now };
  return {
    OR: [
      { createdAt: window },
      { sessions: { some: { createdAt: window } } },
      { studyActivities: { some: { completedAt: window } } },
      { studySessions: { some: { createdAt: window } } },
      { quizAttempts: { some: { startedAt: window } } },
      { orientationAttempts: { some: { startedAt: window } } },
      { messagesSent: { some: { createdAt: window } } },
      { conversations: { some: { updatedAt: window } } },
    ],
  };
}

export const studentActivitySelect = {
  createdAt: true,
  sessions: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
  studyActivities: { orderBy: { completedAt: "desc" }, take: 1, select: { completedAt: true } },
  studySessions: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
  quizAttempts: { orderBy: { startedAt: "desc" }, take: 1, select: { startedAt: true } },
  orientationAttempts: { orderBy: { startedAt: "desc" }, take: 1, select: { startedAt: true } },
  messagesSent: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
  conversations: { orderBy: { updatedAt: "desc" }, take: 1, select: { updatedAt: true } },
} satisfies Prisma.UserSelect;

type StudentActivity = Prisma.UserGetPayload<{ select: typeof studentActivitySelect }>;

export function studentActivityStatus(student: StudentActivity, now: Date) {
  const recorded = [
    student.createdAt,
    student.sessions[0]?.createdAt,
    student.studyActivities[0]?.completedAt,
    student.studySessions[0]?.createdAt,
    student.quizAttempts[0]?.startedAt,
    student.orientationAttempts[0]?.startedAt,
    student.messagesSent[0]?.createdAt,
    student.conversations[0]?.updatedAt,
  ];
  const latest = Math.max(...recorded.flatMap(date => date && date <= now ? [date.getTime()] : []));
  return {
    status: latest >= now.getTime() - ACTIVE_WINDOW_MS ? "active" as const : "inactive" as const,
    lastActive: Number.isFinite(latest) ? new Date(latest).toISOString() : "Jamais",
  };
}
