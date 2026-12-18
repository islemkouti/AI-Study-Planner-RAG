import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subjectsForProfile, subjectTitles } from "@/lib/studyProfiles";
import { activityDay, ACTIVITY_TIME_ZONE } from "@/lib/studyActivityMetrics";

const present = (exam: { id: number; titre: string; date: Date; coefficient: number; difficulte: string | null }) => ({ id: exam.id, subject: exam.titre, date: activityDay(exam.date), time: exam.date.toLocaleTimeString("fr-FR", { timeZone: ACTIVITY_TIME_ZONE, hour: "2-digit", minute: "2-digit" }), coeff: exam.coefficient, difficulty: exam.difficulte ?? "moyen" });
export async function GET() {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  const titles = subjectTitles(subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty));
  const exams = await prisma.exam.findMany({ where: { userId: user.id, titre: { in: [...titles.keys()] } }, orderBy: { date: "asc" } });
  return NextResponse.json({ exams: exams.map(exam => present({ ...exam, titre: titles.get(exam.titre)?.name ?? exam.titre })) }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  const subject = subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).find(subject => subject.name === body?.subject);
  const date = new Date(typeof body?.date === "string" ? body.date : "invalid");
  if (!subject || !Number.isFinite(date.getTime()) || typeof body?.coeff !== "number" || !Number.isFinite(body.coeff) || body.coeff <= 0 || body.coeff > 20 || !["faible", "facile", "moyen", "difficile", "fort"].includes(body?.difficulty)) return NextResponse.json({ error: "Vérifiez la matière, la date, le coefficient et la difficulté." }, { status: 400 });
  const exam = await prisma.exam.create({ data: { userId: user.id, titre: subject.name, date, coefficient: body.coeff, difficulte: body.difficulty } });
  return NextResponse.json({ exam: present(exam) });
}
export async function DELETE(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  if (!Number.isInteger(body?.id)) return NextResponse.json({ error: "Examen invalide." }, { status: 400 });
  await prisma.exam.deleteMany({ where: { id: body.id, userId: user.id } });
  return NextResponse.json({ success: true });
}
