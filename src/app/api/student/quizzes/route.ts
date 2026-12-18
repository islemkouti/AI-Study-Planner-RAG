import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { COURSES } from "@/lib/courses";
import { courseDocumentKey } from "@/lib/revisionDocuments";
import { generateWithGemini, getGeminiErrorMessage, getGeminiResponseStatus } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { quizAudienceForStudent } from "@/lib/quizzes/audiences";
import { nestedQuestions, quizContent, quizInclude, resolveQuizChapter, toPracticeQuiz, visibleQuizWhere } from "@/lib/quizzes/stored";
import { hasStudyLevel, studyLevelLabel } from "@/lib/studyProfiles";

export async function GET(request: Request) {
  const user = await readSession();
  if (user?.role !== "ETUDIANT" || !hasStudyLevel(user)) return NextResponse.json({ error: "Accès réservé aux étudiants." }, { status: 403 });
  const where = visibleQuizWhere(user);
  if (!where) return NextResponse.json({ quizzes: [] });
  const subjectId = new URL(request.url).searchParams.get("subject");
  if (!subjectId) return NextResponse.json({ quizzes: [] });
  const records = await prisma.quiz.findMany({
    where: { ...where, generatedForId: null, subject: { active: true, slug: subjectId } },
    include: quizInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return NextResponse.json({ quizzes: records.flatMap(record => toPracticeQuiz(record) ?? []) });
}

export async function POST(request: Request) {
  const user = await readSession();
  if (user?.role !== "ETUDIANT" || !hasStudyLevel(user)) return NextResponse.json({ error: "Accès réservé aux étudiants." }, { status: 403 });
  const audienceKey = quizAudienceForStudent(user);
  const body = await request.json().catch(() => null);
  if (!audienceKey || typeof body?.subjectId !== "string" || typeof body.chapter !== "string") {
    return NextResponse.json({ error: "Choisissez un chapitre de votre parcours." }, { status: 400 });
  }
  const chapter = await resolveQuizChapter(audienceKey, body.subjectId, body.chapter);
  if (!chapter) return NextResponse.json({ error: "Choisissez un chapitre actif de votre parcours." }, { status: 400 });
  const key = { audienceKey, chapterId: chapter.id, generatedForId: user.id };
  const where = { generatedForId_chapterId_audienceKey: key };
  const existing = await prisma.quiz.findUnique({ where, include: quizInclude });
  if (existing) return NextResponse.json({ quiz: toPracticeQuiz(existing) });
  if (!process.env.GEMINI_API_KEY?.trim()) return NextResponse.json({ error: "La génération IA est indisponible. Vous pouvez utiliser les quiz de révision." }, { status: 503 });

  const course = COURSES.find(item => item.subjectId === body.subjectId && item.chapter === body.chapter);
  const removed = course && await prisma.revisionDocumentRemoval.findUnique({ where: { key: courseDocumentKey(course.id) } });
  const notes = course && !removed ? course.sections.map(section => `${section.title} — ${section.text}`).join("\n") : "";
  const generated = await generateWithGemini(
    `Prépare exactement 5 questions de révision adaptées à ce niveau.\nNiveau : ${studyLevelLabel(user)}\nMatière : ${chapter.subject.nom}\nChapitre : ${body.chapter}\n` +
    `Notes de cours : ${notes.slice(0, 7000)}\nRenvoie un objet JSON dont la clé questions contient les questions. Chaque question a les clés question, options (4 choix distincts), correct (index entre 0 et 3), explanation (justification). Il doit y avoir une seule bonne réponse par question.`,
    { json: true, temperature: 0.4, maxOutputTokens: 8_192 },
  );
  if (generated.status !== 200) return NextResponse.json({ error: getGeminiErrorMessage(generated) }, { status: getGeminiResponseStatus(generated) });
  let input: unknown;
  try { input = JSON.parse(generated.text)?.questions; } catch { /* Invalid provider response. */ }
  const questions = quizContent(input);
  if (questions?.length !== 5) return NextResponse.json({ error: "L’IA n’a pas renvoyé un quiz valide. Réessayez." }, { status: 502 });
  const record = await prisma.quiz.create({
    data: { ...key, titre: `Quiz IA · ${body.chapter}`, subjectId: chapter.subjectId, questions: nestedQuestions(questions, chapter.id) },
    include: quizInclude,
  }).catch(async (error: unknown) => {
    if (typeof error !== "object" || error === null || !("code" in error) || error.code !== "P2002") throw error;
    return prisma.quiz.findUniqueOrThrow({ where, include: quizInclude });
  });
  return NextResponse.json({ quiz: toPracticeQuiz(record) });
}
