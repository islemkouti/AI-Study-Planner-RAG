import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { studentActivitySelect, studentActivityStatus } from "@/lib/studentActivityStatus";
import { prisma } from "@/lib/prisma";
import { readSession } from "@/lib/auth";
import { adminStudentPath, studentPathSelect } from "@/lib/adminStudentPath";

async function requireAdmin() {
  const session = await readSession();
  return session?.role === "ADMIN" ? null : NextResponse.json({ error: "Accès réservé aux administrateurs." }, { status: 403 });
}

function serializeStudent(student: Prisma.UserGetPayload<{ select: typeof studentSelect }>, now: Date) {
  const scores = student.quizAttempts.flatMap(attempt => attempt.completedAt && attempt.score !== null ? [attempt.score] : []);
  return {
    id: student.id,
    name: student.nom,
    email: student.email,
    ...adminStudentPath(student),
    joined: student.createdAt.toISOString(),
    ...studentActivityStatus(student, now),
    score: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0,
    sessions: student._count.studySessions,
  };
}

const studentSelect = {
  ...studentActivitySelect,
  id: true, nom: true, email: true, ...studentPathSelect,
  quizAttempts: { orderBy: { startedAt: "desc" }, select: { score: true, startedAt: true, completedAt: true } },
  _count: { select: { studySessions: true } },
} as const;

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const students = await prisma.user.findMany({ where: { role: "ETUDIANT" }, select: studentSelect, orderBy: { createdAt: "desc" } });
    const now = new Date();
    return NextResponse.json({ students: students.map(student => serializeStudent(student, now)) });
  } catch (error) {
    console.error("Admin students list failed", error);
    return NextResponse.json({ error: "Impossible de charger les étudiants." }, { status: 500 });
  }
}

