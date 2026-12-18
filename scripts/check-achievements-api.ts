import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { subjectsForProfile, quizForProfile } from "../src/lib/studyProfiles";

async function main() {
  const prisma = new PrismaClient();
  const ids: number[] = [];
  const origin = process.env.TEST_BASE_URL ?? "http://localhost:3001";
  try {
    const account = async () => {
      const token = randomBytes(32).toString("hex");
      const user = await prisma.user.create({ data: { nom: "Badge integration test", email: `badge-${token.slice(0, 16)}@example.invalid`, motDePasse: "not-a-login", studyProfile: "bac", bacTrack: "technique", bacObtained: false } });
      ids.push(user.id);
      await prisma.session.create({ data: { userId: user.id, id: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 600000) } });
      return { id: user.id, headers: { Cookie: `session=${token}`, "Content-Type": "application/json" } };
    };
    const student = await account();
    const other = await account();
    const dashboard = async (headers = student.headers) => {
      const response = await fetch(`${origin}/api/student/dashboard`, { headers });
      const data = await response.json(); assert.equal(response.status, 200, JSON.stringify(data)); return data;
    };
    const post = async (body: unknown) => {
      const response = await fetch(`${origin}/api/student/progress`, { method: "POST", headers: student.headers, body: JSON.stringify(body) });
      const data = await response.json(); assert.equal(response.status, 200, JSON.stringify(data)); return data;
    };
    let data = await dashboard();
    assert.ok(data.badges.every((badge: { earned: boolean }) => !badge.earned));
    const subjects = subjectsForProfile("bac", null, "technique");
    const session = await prisma.studySession.create({ data: { userId: student.id, titre: subjects[0].name, debut: new Date(Date.now() - 3600000), fin: new Date(), notes: JSON.stringify({ chapter: "Révision générale" }) } });
    await post({ type: "session", sessionId: session.id });
    await post({ type: "session", sessionId: session.id });
    data = await dashboard();
    assert.equal(data.badges.find((badge: { id: string }) => badge.id === "first-session").earned, true);
    assert.equal(data.statistics.total.sessions, 1);
    assert.equal(data.statistics.total.hours, 1);
    const quiz = quizForProfile("bac", null, "technique");
    const quizBody = { type: "quiz", requestId: randomUUID(), subjectId: quiz.subjectId, chapter: quiz.chapter, quizId: quiz.id, answers: quiz.questions.map(question => question.correct) };
    await post(quizBody); await post(quizBody);
    data = await dashboard();
    assert.equal(data.badges.find((badge: { id: string }) => badge.id === "perfect-quiz").earned, true);
    assert.equal(data.badges.find((badge: { id: string }) => badge.id === "subject-complete").earned, true);
    assert.equal(data.statistics.total.averageQuiz, 100);
    await prisma.studyActivity.createMany({ data: [
      ...Array.from({ length: 9 }, (_, index) => ({ userId: student.id, kind: "session", sourceKey: `fixture-session:${index}`, subjectSlug: subjects[0].id, durationMinutes: 60, completedAt: new Date(), points: 10 })),
      ...Array.from({ length: 13 }, (_, index) => ({ userId: student.id, kind: "course", sourceKey: `fixture-day:${index}`, subjectSlug: subjects[0].id, completedAt: new Date(Date.now() - (index + 1) * 86400000), points: 5 })),
    ] });
    data = await dashboard();
    assert.equal(data.badges.filter((badge: { earned: boolean }) => badge.earned).length, 6);
    assert.equal(data.currentStreak, 14);
    assert.equal(data.statistics.total.hours, 10);
    assert.equal(data.statistics.total.sessions, 10);
    const isolated = await dashboard(other.headers);
    assert.equal(isolated.badges.filter((badge: { earned: boolean }) => badge.earned).length, 0);
    assert.equal(isolated.currentStreak, 0);
    const noManualBadge = await fetch(`${origin}/api/student/progress`, { method: "POST", headers: student.headers, body: JSON.stringify({ type: "badge", earned: true }) });
    assert.equal(noManualBadge.status, 400);
    console.log("Database badges: all six automatic conditions, quiz coverage, duplicate protection, real stats and account isolation OK");
  } finally {
    for (const id of ids) await prisma.user.delete({ where: { id } });
    await prisma.$disconnect();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
