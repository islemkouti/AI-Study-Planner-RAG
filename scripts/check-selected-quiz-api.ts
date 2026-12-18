import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { PrismaClient, type Prisma, type StudyActivity } from "@prisma/client";
import { BAC_TRACKS } from "../src/lib/bacTracks";
import { ENGINEERING_SPECIALTIES } from "../src/lib/engineeringSpecialties";
import { subjectsForProfile, chaptersForProfile, quizForProfile } from "../src/lib/studyProfiles";

async function main() {
  const prisma = new PrismaClient();
  let userId: number | undefined;
  const origin = process.env.TEST_BASE_URL ?? "http://localhost:3001";
  try {
    const token = randomBytes(32).toString("hex");
    const user = await prisma.user.create({ data: { nom: "Selected quiz test", email: `quiz-${token.slice(0, 16)}@example.invalid`, motDePasse: "not-a-login" } });
    userId = user.id;
    await prisma.session.create({ data: { id: createHash("sha256").update(token).digest("hex"), userId, expiresAt: new Date(Date.now() + 600000) } });
    const headers = { Cookie: `session=${token}`, "Content-Type": "application/json" };
    const post = async (path: string, body: unknown, expected = 200) => {
      const response = await fetch(`${origin}/api/student/${path}`, { method: "POST", headers, body: JSON.stringify(body) });
      const data = await response.json(); assert.equal(response.status, expected, JSON.stringify(data)); return data;
    };
    const profiles = [
      ...BAC_TRACKS.map(track => ({ profile: "bac", studyYear: null, bacTrack: track.id, bacObtained: false, specialty: null })),
      { profile: "ingenieur", studyYear: 1, bacTrack: null, bacObtained: null, specialty: null },
      ...ENGINEERING_SPECIALTIES.flatMap(specialty => [2, 3].map(studyYear => ({ profile: "ingenieur", studyYear, bacTrack: null, bacObtained: null, specialty: specialty.id }))),
    ];
    for (const profile of profiles) {
      await post("profile", profile);
      const args = [profile.profile, profile.studyYear, profile.bacTrack, profile.specialty] as const;
      const subjects = subjectsForProfile(...args);
      // Exercise a subject different from the old hardcoded/default quiz.
      const subject = subjects[subjects.length - 1];
      const chapter = chaptersForProfile(...args)[subject.id][0].name;
      const quiz = quizForProfile(...args, { subjectId: subject.id, chapter });
      const body = { type: "quiz", requestId: randomUUID(), subjectId: subject.id, chapter, quizId: quiz.id, answers: quiz.questions.map(question => question.correct) };
      assert.equal((await post("progress", body)).alreadyCompleted, false);
      assert.equal((await post("progress", body)).alreadyCompleted, true);
      const saved: Prisma.ChapterProgressGetPayload<{ include: { chapter: true } }>[] = await prisma.chapterProgress.findMany({ where: { userId, chapter: { subject: { slug: subject.id } } }, include: { chapter: true } });
      assert.equal(saved.length, 1);
      assert.equal(saved[0].chapter.nom, chapter);
      assert.equal(saved[0].progression, 100);
      const activity: StudyActivity = await prisma.studyActivity.findUniqueOrThrow({ where: { userId_sourceKey: { userId, sourceKey: `quiz:${body.requestId}` } } });
      assert.equal(activity.subjectSlug, subject.id); assert.equal(activity.chapterName, chapter); assert.equal(activity.score, 100);
      await post("progress", { ...body, requestId: randomUUID(), quizId: "stale-version" }, 409);
      await post("progress", { ...body, requestId: randomUUID(), subjectId: "forbidden" }, 400);
      await post("progress", { ...body, requestId: randomUUID(), chapter: "forbidden" }, 400);
      await post("progress", { ...body, requestId: randomUUID(), answers: [] }, 400);
      const card = { type: "flashcard", requestId: randomUUID(), subjectId: subject.id, chapter, quizId: quiz.id, cardIndex: 0 };
      assert.equal((await post("progress", card)).alreadyCompleted, false);
      assert.equal((await post("progress", card)).alreadyCompleted, true);
      await post("progress", { ...card, cardIndex: quiz.questions.length }, 400);
      console.log(`${profile.profile} ${profile.studyYear ?? profile.bacTrack} ${profile.specialty ?? ""}: chosen subject/chapter and flashcards saved correctly`);
    }
    console.log("15 profiles: chosen quiz, scoped progress, replay protection, stale bank and forbidden selections OK");
  } finally {
    if (userId !== undefined) await prisma.user.delete({ where: { id: userId } });
    await prisma.$disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
