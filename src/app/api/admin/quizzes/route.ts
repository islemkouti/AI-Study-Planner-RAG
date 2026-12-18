import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { nestedQuestions, quizContent, resolveQuizChapter } from "@/lib/quizzes/stored";

const quizListSelect = {
  id: true, titre: true, audienceKey: true,
  subject: { select: { nom: true } }, chapter: { select: { nom: true } },
  _count: { select: { questions: true } },
} as const;

export async function GET() {
  if ((await readSession())?.role !== "ADMIN") return NextResponse.json({ error: "Accès réservé." }, { status: 403 });
  const quizzes = await prisma.quiz.findMany({
    where: { generatedForId: null, audienceKey: { not: null } },
    select: quizListSelect,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return NextResponse.json({
    quizzes: quizzes.map(quiz => ({
      id: quiz.id, titre: quiz.titre, audienceKey: quiz.audienceKey,
      subject: quiz.subject.nom, chapter: quiz.chapter?.nom ?? null, questionCount: quiz._count.questions,
    })),
  });
}

export async function POST(request: Request) {
  if ((await readSession())?.role !== "ADMIN") return NextResponse.json({ error: "Accès réservé." }, { status: 403 });
  const body = await request.json().catch(() => null);
  const titre = typeof body?.titre === "string" ? body.titre.trim() : "";
  const questions = quizContent(body?.questions);
  if (!titre || titre.length > 200 || !questions || typeof body?.audienceKey !== "string" ||
    typeof body.subjectId !== "string" || typeof body.chapter !== "string") {
    return NextResponse.json({ error: "Renseignez le titre et chaque question avec quatre réponses distinctes, une bonne réponse et sa correction." }, { status: 400 });
  }
  const chapter = await resolveQuizChapter(body.audienceKey, body.subjectId, body.chapter);
  if (!chapter) return NextResponse.json({ error: "Choisissez un chapitre actif du parcours dans Matières & Chapitres." }, { status: 400 });
  const quiz = await prisma.quiz.create({
    data: { titre, audienceKey: body.audienceKey, chapterId: chapter.id, subjectId: chapter.subjectId, questions: nestedQuestions(questions, chapter.id) },
    select: { id: true },
  });
  return NextResponse.json({ quiz: { id: quiz.id, titre, audienceKey: body.audienceKey, subject: chapter.subject.nom, chapter: body.chapter, questionCount: questions.length } }, { status: 201 });
}
