import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasStudyLevel, subjectsForProfile, chaptersForProfile, quizForProfile, subjectTitles } from "@/lib/studyProfiles";
import { COURSES } from "@/lib/courses";
import { courseDocumentKey } from "@/lib/revisionDocuments";
import { ensureProgressChapter } from "@/lib/progress";
import { quizInclude, toPracticeQuiz, visibleQuizWhere } from "@/lib/quizzes/stored";

export async function POST(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  if (!hasStudyLevel(user)) return NextResponse.json({ error: "Choisissez votre parcours avant de continuer." }, { status: 403 });
  const subjects = subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty);
  const chapters = chaptersForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty);
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  const quizSelection = { ...(body.subjectId !== undefined ? { subjectId: body.subjectId } : {}), ...(body.chapter !== undefined ? { chapter: body.chapter } : {}) };
  let selectedQuiz = quizForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty, quizSelection);
  if (body.type === "quiz" || body.type === "flashcard") {
    if (typeof body.quizId === "string" && /^stored-[1-9]\d*$/.test(body.quizId)) {
      const id = Number(body.quizId.slice(7));
      const where = visibleQuizWhere(user);
      const record = where && id <= 2147483647 ? await prisma.quiz.findFirst({ where: { ...where, id }, include: quizInclude }) : null;
      const quiz = record && toPracticeQuiz(record);
      if (!quiz || quiz.subjectId !== body.subjectId || quiz.chapter !== body.chapter) return NextResponse.json({ error: "Quiz indisponible pour votre parcours." }, { status: 404 });
      selectedQuiz = quiz;
    }
    if ((body.subjectId !== undefined && typeof body.subjectId !== "string") || (body.chapter !== undefined && typeof body.chapter !== "string") || !selectedQuiz.subjectId || !selectedQuiz.questions.length) return NextResponse.json({ error: "Choisissez une matière et un chapitre de votre parcours." }, { status: 400 });
    if (body.quizId !== undefined && body.quizId !== selectedQuiz.id) return NextResponse.json({ error: "Le quiz a changé. Revenez à la sélection et relancez-le." }, { status: 409 });
  }
  let activity: { kind: string; sourceKey: string; subjectSlug: string; chapterName?: string; quizResults?: { chapter: string; score: number }[]; points: number; score?: number; durationMinutes?: number };
  const updates: { name: string; increment?: number; score?: number; session?: boolean }[] = [];
  let sessionId: number | undefined;
  if (body.type === "quiz") {
    const quiz = selectedQuiz;
    const answers: unknown = body.answers;
    if (typeof body.requestId !== "string" || !/^[a-zA-Z0-9-]{16,80}$/.test(body.requestId) || !Array.isArray(answers) || answers.length !== quiz.questions.length ||
      !quiz.questions.every((question, index) => Number.isInteger(answers[index]) && answers[index] >= 0 && answers[index] < question.options.length)) {
      return NextResponse.json({ error: "Répondez à toutes les questions et relancez le quiz si nécessaire." }, { status: 400 });
    }
    const score = Math.round(100 * answers.filter((answer, index) => answer === quiz.questions[index].correct).length / answers.length);
    activity = { kind: "quiz", sourceKey: `quiz:${body.requestId}`, subjectSlug: quiz.subjectId, ...(quiz.chapter !== "all" ? { chapterName: quiz.chapter } : {}), points: 10 + Math.round(score / 10), score };
    for (const name of new Set(quiz.chapters)) {
      const indices = quiz.chapters.flatMap((chapter, index) => chapter === name ? [index] : []);
      updates.push({ name, score: Math.round(100 * indices.filter(index => answers[index] === quiz.questions[index].correct).length / indices.length) });
    }
    activity.quizResults = updates.map(update => ({ chapter: update.name, score: update.score! }));
  } else if (body.type === "flashcard") {
    const quiz = selectedQuiz;
    if (typeof body.requestId !== "string" || !/^[a-zA-Z0-9-]{16,80}$/.test(body.requestId) || !Number.isInteger(body.cardIndex) || body.cardIndex < 0 || body.cardIndex >= quiz.questions.length) return NextResponse.json({ error: "Carte invalide." }, { status: 400 });
    const name = quiz.chapters[body.cardIndex];
    activity = { kind: "flashcard", sourceKey: `flashcard:${body.requestId}:${body.cardIndex}`, subjectSlug: quiz.subjectId, chapterName: name, points: 2 };
    updates.push({ name, increment: 2 });
  } else if (body.type === "course" && typeof body.courseId === "string") {
    const course = COURSES.find(course => course.id === body.courseId && subjects.some(subject => subject.id === course.subjectId));
    if (!course) return NextResponse.json({ error: "Ce cours ne fait pas partie de votre parcours." }, { status: 400 });
    if (await prisma.revisionDocumentRemoval.findUnique({ where: { key: courseDocumentKey(course.id) } })) {
      return NextResponse.json({ error: "Ce cours a été retiré." }, { status: 404 });
    }
    activity = { kind: "course", sourceKey: `course:${course.id}`, subjectSlug: course.subjectId, chapterName: course.chapter, points: 5 };
    updates.push({ name: course.chapter, increment: 5 });
  } else if (body.type === "session" && Number.isInteger(body.sessionId)) {
    const session = await prisma.studySession.findFirst({ where: { id: body.sessionId, userId: user.id } });
    if (!session) return NextResponse.json({ error: "Séance introuvable." }, { status: 404 });
    if (session.status === "TERMINEE") return NextResponse.json({ success: true, alreadyCompleted: true });
    if (session.status !== "PLANIFIEE") return NextResponse.json({ error: "Cette séance ne peut pas être validée." }, { status: 400 });
    const subject = [...subjectTitles(subjects)].find(([title]) =>
      title.toLocaleLowerCase("fr") === session.titre.toLocaleLowerCase("fr"))?.[1];
    if (!subject) return NextResponse.json({ error: "Cette séance ne correspond pas à votre parcours." }, { status: 400 });
    let details: { chapter?: string } = {};
    try { details = JSON.parse(session.notes ?? "{}"); } catch { /* Legacy session. */ }
    const chapter = chapters[subject.id]?.find(chapter => chapter.name === details.chapter);
    // General revision counts as effort, without crediting all chapters in a subject.
    if (chapter) updates.push({ name: chapter.name, increment: 10, session: true });
    sessionId = session.id;
    activity = { kind: "session", sourceKey: `session:${session.id}`, subjectSlug: subject.id, chapterName: chapter?.name, points: 10,
      durationMinutes: Math.max(0, Math.round((session.fin.getTime() - session.debut.getTime()) / 60000)) };
  } else return NextResponse.json({ error: "Activité invalide." }, { status: 400 });

  const recorded = await prisma.$transaction(async tx => {
    // Lock this student's row so concurrent completions cannot lose progress updates.
    await tx.user.update({ where: { id: user.id }, data: { updatedAt: new Date() } });
    const created = await tx.studyActivity.createMany({ data: { userId: user.id, ...activity }, skipDuplicates: true });
    if (!created.count) return false;
    if (sessionId !== undefined) {
      const claimed = await tx.studySession.updateMany({ where: { id: sessionId, userId: user.id, status: "PLANIFIEE" }, data: { status: "TERMINEE" } });
      if (!claimed.count) throw new Error("SESSION_ALREADY_CHANGED");
    }
    for (const update of updates) {
      const chapter = await ensureProgressChapter(tx, activity.subjectSlug, update.name);
      const saved = await tx.chapterProgress.upsert({ where: { userId_chapterId: { userId: user.id, chapterId: chapter.id } }, create: { userId: user.id, chapterId: chapter.id }, update: {} });
      await tx.chapterProgress.update({ where: { id: saved.id }, data: {
        progression: update.score === undefined ? Math.min(100, saved.progression + (update.increment ?? 0)) : Math.max(saved.progression, update.score),
        ...(update.session ? { sessionsCount: { increment: 1 } } : {}),
      } });
    }
    return true;
  });
  return NextResponse.json({ success: true, alreadyCompleted: !recorded, points: recorded ? activity.points : 0 });
}

export async function GET() {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  const progress = await prisma.chapterProgress.findMany({
    where: { userId: user.id, chapter: { active: true, subject: { active: true, slug: { in: subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).map(subject => subject.id) } } } },
    select: { progression: true, sessionsCount: true, chapter: { select: { nom: true, subject: { select: { slug: true } } } } },
  });
  return NextResponse.json({ progress: progress.map(item => ({ subjectId: item.chapter.subject.slug, chapter: item.chapter.nom, progress: Math.max(0, Math.min(100, item.progression)), sessions: item.sessionsCount })) }, { headers: { "Cache-Control": "no-store" } });
}
