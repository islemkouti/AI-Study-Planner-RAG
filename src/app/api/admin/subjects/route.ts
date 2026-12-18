import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { syncStudyCatalogue } from "@/lib/syncStudyCatalogue";
import { studentCatalogue } from "@/lib/studentCatalogue";
import { quizAudienceForStudent } from "@/lib/quizzes/audiences";

async function denied() {
  const user = await readSession();
  return user?.role === "ADMIN" ? null : NextResponse.json({ error: "Accès réservé aux administrateurs." }, { status: 403 });
}

export async function GET() {
  try {
    const rejection = await denied();
    if (rejection) return rejection;
    const [records, students, scores] = await Promise.all([
      prisma.subject.findMany({ where: { slug: { startsWith: "custom-" } }, orderBy: { nom: "asc" }, include: {
        chapters: { orderBy: { ordre: "asc" } }, _count: { select: { enrollments: true } },
        quizzes: { select: { attempts: { where: { completedAt: { not: null } }, select: { score: true } } } },
      } }),
      prisma.user.findMany({ where: { role: "ETUDIANT" }, select: { studyProfile: true, studyYear: true, bacTrack: true, filiere: { select: { slug: true } } } }),
      prisma.studyActivity.groupBy({ by: ["subjectSlug"], where: { kind: "quiz", user: { role: "ETUDIANT" } }, _avg: { score: true } }),
    ]);
    const enrollments = new Map<string, number>();
    for (const student of students) {
      const audience = quizAudienceForStudent({ ...student, specialty: student.filiere?.slug });
      if (audience) enrollments.set(audience, (enrollments.get(audience) ?? 0) + 1);
    }
    const scoresBySubject = new Map(scores.map(item => [item.subjectSlug, item._avg.score]));
    const curriculum = studentCatalogue().map(({ subject, chapters, group, audienceKey }) => ({
      id: subject.id, name: subject.name, color: subject.color, active: true, group, custom: false,
      chapters, chapterCount: chapters.length, studentCount: enrollments.get(audienceKey) ?? 0,
      avgScore: Math.round(scoresBySubject.get(subject.id) ?? 0),
    }));
    const custom = records.map(subject => {
      const scores = subject.quizzes.flatMap(quiz => quiz.attempts).flatMap(attempt => attempt.score === null ? [] : [attempt.score]);
      return { id: subject.slug, name: subject.nom, color: subject.couleur ?? "#4F46E5", active: subject.active, group: "Matières personnalisées", custom: true, chapterCount: subject.chapters.length, chapters: subject.chapters.map(chapter => chapter.nom), studentCount: subject._count.enrollments, avgScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0 };
    });
    return NextResponse.json({ subjects: [...curriculum, ...custom] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin subjects read failed", error);
    return NextResponse.json({ error: "Impossible de charger les matières." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const rejection = await denied();
    if (rejection) return rejection;
    const body = await request.json();
    if (body.action === "sync") return NextResponse.json(await syncStudyCatalogue());
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const color = typeof body.color === "string" && /^#[0-9a-f]{6}$/i.test(body.color) ? body.color : "#4F46E5";
    if (body.action === "create") {
      if (!name || name.length > 200) return NextResponse.json({ error: "Nom de matière invalide." }, { status: 400 });
      await prisma.subject.create({ data: { slug: `custom-${randomUUID()}`, nom: name, couleur: color } });
    } else {
      if (typeof body.id !== "string") return NextResponse.json({ error: "Matière invalide." }, { status: 400 });
      if (!body.id.startsWith("custom-")) return NextResponse.json({ error: "Cette matière appartient au programme partagé avec l’espace étudiant." }, { status: 403 });
      const subject = await prisma.subject.findUnique({ where: { slug: body.id } });
      if (!subject) return NextResponse.json({ error: "Matière introuvable." }, { status: 404 });
      if (body.action === "update") {
        if (!name || name.length > 200) return NextResponse.json({ error: "Nom de matière invalide." }, { status: 400 });
        await prisma.subject.update({ where: { id: subject.id }, data: { nom: name, couleur: color } });
      } else if (body.action === "activate") {
        await prisma.subject.update({ where: { id: subject.id }, data: { active: true } });
      } else if (body.action === "delete") {
        await prisma.$transaction([
          prisma.resource.updateMany({ where: { subjectId: subject.id }, data: { active: false } }),
          prisma.subject.delete({ where: { id: subject.id } }),
        ]);
      } else if (body.action === "addChapter") {
        if (!name || name.length > 200) return NextResponse.json({ error: "Nom de chapitre invalide." }, { status: 400 });
        await prisma.$transaction(async tx => {
          const existing = await tx.chapter.findMany({ where: { subjectId: subject.id }, select: { nom: true, ordre: true } });
          if (existing.some(chapter => chapter.nom === name)) throw new Error("DUPLICATE_CHAPTER");
          await tx.chapter.create({ data: { subjectId: subject.id, nom: name, ordre: Math.max(-1, ...existing.map(chapter => chapter.ordre)) + 1 } });
        });
      } else if (body.action === "deleteChapter") {
        if (!name) return NextResponse.json({ error: "Chapitre invalide." }, { status: 400 });
        await prisma.chapter.deleteMany({ where: { subjectId: subject.id, nom: name } });
      } else return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "DUPLICATE_CHAPTER") return NextResponse.json({ error: "Ce chapitre existe déjà." }, { status: 409 });
    console.error("Admin subjects write failed", error);
    return NextResponse.json({ error: "Impossible d’enregistrer la modification." }, { status: 500 });
  }
}
