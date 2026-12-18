import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { quizAudienceCatalogue, quizAudienceForStudent } from "@/lib/quizzes/audiences";
import type { PracticeQuiz } from "@/lib/quizzes/types";
import type { StudyLevel } from "@/lib/studyProfiles";

export const quizInclude = {
  subject: { select: { slug: true, nom: true } },
  chapter: { select: { nom: true } },
  questions: { orderBy: { ordre: "asc" }, include: { options: { orderBy: { ordre: "asc" } } } },
} satisfies Prisma.QuizInclude;

export function quizContent(input: unknown) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 20) return null;
  const questions: { question: string; options: string[]; correct: number; explanation: string }[] = [];
  for (const item of input) {
    const question = typeof item?.question === "string" ? item.question.trim() : "";
    const explanation = typeof item?.explanation === "string" ? item.explanation.trim() : "";
    const options = Array.isArray(item?.options) ? item.options.map((option: unknown) => typeof option === "string" ? option.trim() : "") : [];
    const correct = item?.correct;
    if (!question || question.length > 1500 || !explanation || explanation.length > 2000 ||
      options.length !== 4 || options.some((option: string) => !option || option.length > 500) ||
      new Set(options.map((option: string) => option.toLocaleLowerCase("fr"))).size !== 4 ||
      !Number.isInteger(correct) || correct < 0 || correct > 3) return null;
    questions.push({ question, explanation, options, correct });
  }
  return questions;
}

export function nestedQuestions(questions: NonNullable<ReturnType<typeof quizContent>>, chapterId: number) {
  return {
    create: questions.map((item, index) => ({
      enonce: item.question, explication: item.explanation, ordre: index, chapterId,
      options: { create: item.options.map((texte, ordre) => ({ texte, ordre, correcte: ordre === item.correct })) },
    })),
  };
}

export async function resolveQuizChapter(audienceKey: string, subjectId: string, chapter: string) {
  const catalogue = quizAudienceCatalogue(audienceKey);
  if (!catalogue?.chapters[subjectId]?.some(item => item.name === chapter)) return null;
  return prisma.chapter.findFirst({
    where: { nom: chapter, active: true, subject: { slug: subjectId, active: true } },
    select: { id: true, subjectId: true, subject: { select: { nom: true } } },
  });
}

export function visibleQuizWhere(user: StudyLevel & { id: number }): Prisma.QuizWhereInput | null {
  const audienceKey = quizAudienceForStudent(user);
  if (!audienceKey) return null;
  return { audienceKey, active: true, subject: { active: true }, chapter: { active: true }, OR: [{ generatedForId: null }, { generatedForId: user.id }] };
}

export function toPracticeQuiz(record: Prisma.QuizGetPayload<{ include: typeof quizInclude }>): PracticeQuiz | null {
  const chapter = record.chapter?.nom;
  if (!chapter || !record.audienceKey || !quizAudienceCatalogue(record.audienceKey)?.chapters[record.subject.slug]?.some(item => item.name === chapter)) return null;
  const questions = record.questions.map(item => ({
    id: String(item.id), question: item.enonce, options: item.options.map(option => option.texte),
    correct: item.options.findIndex(option => option.correcte), explanation: item.explication ?? "",
    hint: item.indice ?? "", difficulty: "Application" as const,
  }));
  if (!questions.length || questions.some(item => item.correct < 0)) return null;
  return { id: `stored-${record.id}`, title: record.titre, subjectId: record.subject.slug, subjectName: record.subject.nom, chapter, questions, chapters: questions.map(() => chapter) };
}
