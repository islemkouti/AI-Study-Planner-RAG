import { hasStudyLevel } from "@/lib/studyProfiles";
import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { generateWithGemini, getGeminiErrorMessage, getGeminiResponseStatus } from "@/lib/gemini";
import { T } from "@/lib/data";
import type { StudyPlanEvent } from "@/lib/studyPlan";
import { PROFILE_LABELS, subjectsForProfile, chaptersForProfile, studyLevelLabel, subjectTitles } from "@/lib/studyProfiles";
import { prisma } from "@/lib/prisma";
import { generatedSessionFilter } from "@/lib/studyVerifyPlan";

export const runtime = "nodejs";

const colors = [T.indigo, T.teal, T.amber, T.purple, T.orange];
const DAYS: Record<string, number> = { Lun: 1, Mar: 2, Mer: 3, Jeu: 4, Ven: 5, Sam: 6, Dim: 7 };
type ExamInput = { subject: string; date: string; time: string; coeff: number; difficulty: string };

function currentWeekBounds(offset = 0) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const weekday = start.getUTCDay() || 7;
  start.setUTCDate(start.getUTCDate() - weekday + 1);
  start.setUTCDate(start.getUTCDate() + 7 * offset);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);
  return { start, end };
}

function sessionToEvent(session: { id: number; titre: string; debut: Date; fin: Date; notes: string | null }): StudyPlanEvent {
  let details: { chapter?: string; type?: string; color?: string; origin?: string; description?: string;
    priority?: string; subjectId?: string; sources?: string[] } = {};
  try { details = JSON.parse(session.notes ?? "{}"); } catch { /* Older sessions may not contain JSON details. */ }
  return {
    id: session.id,
    day: session.debut.getUTCDay() || 7,
    start: session.debut.getUTCHours() + session.debut.getUTCMinutes() / 60,
    duration: (session.fin.getTime() - session.debut.getTime()) / 3_600_000,
    subject: session.titre,
    chapter: details.chapter ?? "Révision générale",
    type: details.type ?? "révision",
    color: details.color ?? T.indigo,
    ...(details.origin === "studyverify" ? {
      description: details.description, priority: details.priority,
      sourceLinks: (details.sources ?? []).map(id =>
        `/api/student/studyverify/documents/${id}?subject=${encodeURIComponent(details.subjectId ?? "")}`),
    } : {}),
  };
}

export async function GET(request: Request) {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });
  const offset = Number(new URL(request.url).searchParams.get("week") ?? 0);
  if (!Number.isInteger(offset) || Math.abs(offset) > 104) {
    return NextResponse.json({ error: "Semaine invalide." }, { status: 400 });
  }
  const { start, end } = currentWeekBounds(offset);
  const titles = subjectTitles(subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty));
  const sessions = await prisma.studySession.findMany({
    where: { userId: user.id, status: "PLANIFIEE", titre: { in: [...titles.keys()] }, debut: { gte: start, lt: end } },
    orderBy: { debut: "asc" },
  });
  return NextResponse.json({ events: sessions.map(session => sessionToEvent({ ...session, titre: titles.get(session.titre)?.name ?? session.titre })) });
}

export async function POST(request: Request) {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });

  let body: { slots?: unknown; exams?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  if (!Array.isArray(body.slots) || body.slots.length === 0 || body.slots.length > 100 || !Array.isArray(body.exams)) {
    return NextResponse.json({ error: "Ajoutez au moins un créneau libre valide." }, { status: 400 });
  }

  const slots = body.slots.filter((slot): slot is string => typeof slot === "string" && /^(Lun|Mar|Mer|Jeu|Ven|Sam|Dim)-(8|9|1[0-9]|20)$/.test(slot));
  if (slots.length !== body.slots.length) return NextResponse.json({ error: "Un ou plusieurs créneaux sont invalides." }, { status: 400 });
  const exams = body.exams.filter((exam): exam is ExamInput => exam && typeof exam.subject === "string" && typeof exam.date === "string");

  if (!hasStudyLevel(user)) return NextResponse.json({ error: "Choisissez votre catégorie avant de continuer." }, { status: 403 });
  const prompt = [
    `Niveau: ${studyLevelLabel(user)}. Matières autorisées: ${subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).map(s => s.name).join(", ")}.`,
    `Chapitres autorisés par matière : ${JSON.stringify(Object.fromEntries(subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).map(subject => [subject.name, chaptersForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty)[subject.id]?.map(chapter => chapter.name)])))}. Choisis un chapitre dans cette liste.`,
    "Crée un planning hebdomadaire réaliste de révision pour un étudiant, en français.",
    "Les créneaux libres sont des intervalles horaires d'une heure. Chaque séance doit commencer à une heure entière et durer 1 heure, pour tenir dans exactement un créneau libre.",
    "Utilise les matières des examens et leur coefficient/difficulté pour prioriser. Pour chapter, donne un chapitre pertinent ou 'Révision générale'. Type doit être 'révision', 'quiz' ou 'cours'.",
    "N'ajoute aucun examen comme séance. N'invente jamais un créneau. Retourne exclusivement un tableau JSON valide avec les objets {id, day, start, duration, subject, chapter, type, color}; day est 1=Lun à 7=Dim, start est l'heure numérique, duration vaut 1, color est une couleur hexadécimale.",
    `Créneaux libres: ${JSON.stringify(slots)}`,
    `Examens: ${JSON.stringify(exams)}`,
  ].join("\n\n");

  try {
    const result = await generateWithGemini(prompt, { temperature: 0.1, json: true, maxOutputTokens: 12_288 });
    if (result.status !== 200) return NextResponse.json({ error: getGeminiErrorMessage(result) }, { status: getGeminiResponseStatus(result) });

    let parsed: unknown;
    try { parsed = JSON.parse(result.text); } catch {
      return NextResponse.json({ error: "Gemini a renvoyé un planning invalide. Réessayez." }, { status: 502 });
    }
    if (!Array.isArray(parsed)) return NextResponse.json({ error: "Le planning reçu est invalide." }, { status: 502 });

    const freeSlots = new Set(slots);
    const events: StudyPlanEvent[] = [];
    for (const item of parsed.slice(0, 70)) {
      if (!item || !Number.isInteger(item.day) || item.day < 1 || item.day > 7 ||
        !Number.isInteger(item.start) || item.start < 8 || item.start > 20 ||
        typeof item.duration !== "number" || item.duration <= 0 || item.duration > 1 ||
        typeof item.subject !== "string" || !item.subject.trim() ||
        typeof item.chapter !== "string" || typeof item.type !== "string") continue;
      if (!subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).some(s => s.name === item.subject)) continue;
      const subject = subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).find(s => s.name === item.subject)!;
      const allowedChapters = chaptersForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty)[subject.id] ?? [];
      if (item.chapter !== "Révision générale" && !allowedChapters.some(chapter => chapter.name === item.chapter)) continue;
      const day = Object.keys(DAYS).find((key) => DAYS[key] === item.day);
      if (!day || !freeSlots.has(`${day}-${item.start}`) || item.start + item.duration > 21) continue;
      freeSlots.delete(`${day}-${item.start}`);
      events.push({
        id: events.length + 1, day: item.day, start: item.start, duration: item.duration,
        subject: item.subject.slice(0, 100), chapter: item.chapter.slice(0, 120),
        type: item.type.slice(0, 30), color: colors[events.length % colors.length],
      });
    }
    const { start, end } = currentWeekBounds();
    if (!events.length) return NextResponse.json({ error: "Aucune séance valide n’a été générée. Réessayez." }, { status: 502 });
    const sessions = events.map((event) => {
      const debut = new Date(start);
      debut.setUTCDate(debut.getUTCDate() + event.day - 1);
      debut.setUTCHours(event.start, 0, 0, 0);
      const fin = new Date(debut.getTime() + event.duration * 3_600_000);
      return {
        userId: user.id,
        titre: event.subject,
        debut,
        fin,
        notes: JSON.stringify({ chapter: event.chapter, type: event.type, color: event.color }),
      };
    });
    await prisma.$transaction(async (tx) => {
      await tx.studySession.deleteMany({
        where: { ...generatedSessionFilter, userId: user.id, status: "PLANIFIEE", debut: { gte: start, lt: end } },
      });
      await tx.studySession.createMany({ data: sessions });
    });
    const persisted = await prisma.studySession.findMany({
      where: { userId: user.id, status: "PLANIFIEE", debut: { gte: start, lt: end } },
      orderBy: { debut: "asc" },
    });
    return NextResponse.json({ events: persisted.map(sessionToEvent) });
  } catch (error) {
    if (error instanceof Error && error.message === "GEMINI_NOT_CONFIGURED") {
      return NextResponse.json({ error: "Configurez GEMINI_API_KEY dans .env pour générer un planning, puis redémarrez le serveur." }, { status: 503 });
    }
    return NextResponse.json({ error: "Impossible de contacter Gemini. Réessayez." }, { status: 502 });
  }
}
