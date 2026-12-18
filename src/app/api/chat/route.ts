import { hasStudyLevel, studyLevelLabel, subjectsForProfile, chaptersForProfile } from "@/lib/studyProfiles";
import { ChatRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { generatedSessionFilter } from "@/lib/studyVerifyPlan";
import { generateWithGemini, getGeminiErrorMessage, getGeminiResponseStatus } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { T } from "@/lib/data";
import type { StudyPlanEvent } from "@/lib/studyPlan";

export const runtime = "nodejs";

type Message = { role: "user" | "assistant"; content: string };
const PLAN_COLORS = [T.indigo, T.teal, T.amber, T.purple];

function currentWeekBounds() {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const weekday = start.getUTCDay() || 7;
  start.setUTCDate(start.getUTCDate() - weekday + 1);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);
  return { start, end };
}

function isPlanningRequest(message: string) {
  const normalized = message.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return /\b(plann?\w*|planifi\w*|emploi du temps)\b/.test(normalized);
}

function toMessage(message: { id: number; role: ChatRole; contenu: string; createdAt: Date }) {
  return {
    id: message.id,
    role: message.role === "USER" ? "user" : "assistant",
    content: message.contenu,
    time: message.createdAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
  };
}

export async function GET() {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });

  const conversation = await prisma.chatConversation.findFirst({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { messages: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] } },
  });

  return NextResponse.json({
    conversationId: conversation?.id ?? null,
    messages: conversation?.messages.map(toMessage) ?? [],
  });
}

export async function POST(request: Request) {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Session expirée. Reconnectez-vous." }, { status: 401 });

  if (!hasStudyLevel(user)) return NextResponse.json({ error: "Choisissez votre catégorie avant de continuer." }, { status: 403 });

  let body: { message?: unknown; conversationId?: unknown; studyPlan?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Requête JSON invalide." }, { status: 400 });
  }
  if (typeof body.message !== "string" || !body.message.trim() || body.message.length > 4000) {
    return NextResponse.json({ error: "Le message est vide ou trop long." }, { status: 400 });
  }
  const userMessage = body.message.trim();
  if (body.conversationId !== undefined && body.conversationId !== null &&
    (!Number.isInteger(body.conversationId) || (body.conversationId as number) < 1)) {
    return NextResponse.json({ error: "Conversation invalide." }, { status: 400 });
  }

  const conversation = typeof body.conversationId === "number"
    ? await prisma.chatConversation.findFirst({
      where: { id: body.conversationId, userId: user.id },
      include: { messages: { orderBy: [{ createdAt: "asc" }, { id: "asc" }], take: 100 } },
    })
    : null;
  if (typeof body.conversationId === "number" && !conversation) {
    return NextResponse.json({ error: "Cette conversation est introuvable." }, { status: 404 });
  }

  const history: Message[] = (conversation?.messages ?? []).slice(-20).map((item) => ({
    role: item.role === "USER" ? "user" : "assistant",
    content: item.contenu,
  }));
  const plan = Array.isArray(body.studyPlan) ? body.studyPlan.slice(0, 100) : [];
  const profileInstruction = `Niveau exact: ${studyLevelLabel(user)}. ` + (user.studyProfile === "bac" ? "Niveau: baccalauréat. Privilégie le programme du lycée, les cours et les annales du bac." : "Niveau: cycle ingénieur. Adapte les cours, TD, TP et explications au niveau supérieur.");
  const prompt = [
    profileInstruction,
    `Matières et chapitres du parcours : ${JSON.stringify(Object.fromEntries(subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).map(subject => [subject.name, chaptersForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty)[subject.id]?.map(chapter => chapter.name)])))}. Pour les révisions et le planning, respecte ce parcours.`,
    "Tu es un assistant pédagogique spécialisé dans la révision, tu réponds en français, avec clarté et bienveillance.",
    "Explique les notions étape par étape, adapte la difficulté, et propose des questions d'entraînement si utile.",
    "Tu peux conseiller des changements au planning, mais ne prétends pas les avoir appliqués.",
    `Planning hebdomadaire actuel de l'étudiant (JSON): ${JSON.stringify(plan)}`,
    "Historique récent (les 20 derniers messages au maximum):",
    ...history.map((item) => `${item.role === "user" ? "Étudiant" : "Assistant"}: ${item.content}`),
    `Étudiant: ${userMessage}`,
    "Assistant:",
  ].join("\n\n");

  let usageStatus = "error";
  try {
    let planEvents: StudyPlanEvent[] | undefined;
    let plannedReply: string | null = null;
    if (isPlanningRequest(userMessage)) {
      const generated = await generateWithGemini([
        profileInstruction,
        "Tu crées le planning hebdomadaire de révision demandé par l'étudiant.",
        "Réponds uniquement par un tableau JSON valide d'objets {day,start,duration,subject,chapter,type}.",
        "day vaut 1=lundi à 7=dimanche. Respecte les jours demandés; si l'étudiant demande le weekend, utilise uniquement 6=samedi et 7=dimanche. start est une heure entière entre 8 et 18. duration est en heures, entre 0.5 et 2. Les séances ne doivent pas se chevaucher.",
        "Quand l'étudiant indique 2 heures par semaine et cite plusieurs matières sans préciser un total commun, prévois 2 heures hebdomadaires pour chaque matière citée. Répartis les séances sur samedi et dimanche. Si la demande porte sur Réseaux et Bases de données à raison de 2 heures chacune, crée une séance de 2 heures pour Réseaux le samedi à 10h et une séance de 2 heures pour Bases de données le dimanche à 10h.",
        "N'invente pas d'autres matières. Le type doit être 'révision'.",
        `Demande de l'étudiant: ${userMessage}`,
        `Catalogue du parcours : ${JSON.stringify(Object.fromEntries(subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).map(subject => [subject.name, chaptersForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty)[subject.id]?.map(chapter => chapter.name)])))}. Utilise ces noms de matières et ces chapitres, ou 'Révision générale'.`,
      ].join("\n\n"), { temperature: 0.1, json: true, maxOutputTokens: 12_288 });
      if (generated.status !== 200 || !generated.text) return NextResponse.json({ error: getGeminiErrorMessage(generated) }, { status: getGeminiResponseStatus(generated) });

      let parsed: unknown;
      try { parsed = JSON.parse(generated.text); } catch {
        return NextResponse.json({ error: "Gemini a renvoyé un planning invalide. Reformulez votre demande." }, { status: 502 });
      }
      if (!Array.isArray(parsed)) return NextResponse.json({ error: "Gemini a renvoyé un planning invalide. Reformulez votre demande." }, { status: 502 });
      planEvents = parsed.slice(0, 14).flatMap((item, index): StudyPlanEvent[] => {
        if (!item || typeof item !== "object") return [];
        const event = item as Record<string, unknown>;
        if (!Number.isInteger(event.day) || (event.day as number) < 1 || (event.day as number) > 7 || !Number.isInteger(event.start) || (event.start as number) < 8 ||
          (event.start as number) > 18 || typeof event.duration !== "number" || event.duration <= 0 || event.duration > 2 ||
          typeof event.subject !== "string" || !event.subject.trim() || typeof event.chapter !== "string") return [];
        if (user.studyProfile === "bac" || user.studyYear === 2 || user.studyYear === 3) {
          const subject = subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty).find(subject => subject.name === (event.subject as string).trim());
          if (!subject) return [];
          const chapter = (event.chapter as string).trim();
          if (chapter && chapter !== "Révision générale" && !chaptersForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty)[subject.id]?.some(item => item.name === chapter)) return [];
        }
        return [{ id: index + 1, day: event.day as number, start: event.start as number, duration: event.duration,
          subject: event.subject.trim().slice(0, 100), chapter: event.chapter.trim().slice(0, 120) || "Révision générale",
          type: "révision", color: PLAN_COLORS[index % PLAN_COLORS.length] }];
      });
      const occupied: StudyPlanEvent[] = [];
      planEvents = planEvents.filter((event) => {
        if (occupied.some(other => other.day === event.day && event.start < other.start + other.duration && other.start < event.start + event.duration)) return false;
        occupied.push(event);
        return true;
      });
      if (!planEvents.length) return NextResponse.json({ error: "Aucune séance valide n'a été générée. Reformulez votre demande." }, { status: 502 });

      const { start, end } = currentWeekBounds();
      const sessions = planEvents.map((event) => {
        const debut = new Date(start);
        debut.setUTCDate(debut.getUTCDate() + event.day - 1);
        debut.setUTCHours(event.start, 0, 0, 0);
        return { userId: user.id, titre: event.subject, debut,
          fin: new Date(debut.getTime() + event.duration * 3_600_000),
          notes: JSON.stringify({ chapter: event.chapter, type: event.type, color: event.color }) };
      });
      const savedSessions = await prisma.$transaction(async (tx) => {
        await tx.studySession.deleteMany({ where: { ...generatedSessionFilter, userId: user.id, status: "PLANIFIEE", debut: { gte: start, lt: end } } });
        await tx.studySession.createMany({ data: sessions });
        return tx.studySession.findMany({ where: { userId: user.id, status: "PLANIFIEE", debut: { gte: start, lt: end } }, orderBy: { debut: "asc" } });
      });
      planEvents = savedSessions.map((session, index) => {
        let details: { chapter?: string; type?: string; color?: string } = {};
        try { details = JSON.parse(session.notes ?? "{}"); } catch { /* Ignore malformed legacy notes. */ }
        return { id: session.id, day: session.debut.getUTCDay() || 7,
          start: session.debut.getUTCHours() + session.debut.getUTCMinutes() / 60,
          duration: (session.fin.getTime() - session.debut.getTime()) / 3_600_000, subject: session.titre,
          chapter: details.chapter ?? "Révision générale", type: details.type ?? "révision",
          color: details.color ?? PLAN_COLORS[index % PLAN_COLORS.length] };
      });
      const dayNames = ["", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
      const schedule = planEvents.map((event) => `${dayNames[event.day]} ${event.start}h–${event.start + event.duration}h : ${event.subject} — ${event.chapter}`).join("\n");
      plannedReply = `C'est fait : ton planning est enregistré et affiché dans le calendrier et le tableau de bord pour cette semaine.\n\n${schedule}`;
    }
    const result = plannedReply
      ? { status: 200, text: plannedReply }
      : await generateWithGemini(prompt);
    if (result.status !== 200) return NextResponse.json({ error: getGeminiErrorMessage(result) }, { status: getGeminiResponseStatus(result) });
    if (!result.text) return NextResponse.json({ error: "L'assistant n'a pas renvoyé de réponse." }, { status: 502 });

    const saved = await prisma.$transaction(async (tx) => {
      const activeConversation = conversation
        ? await tx.chatConversation.update({ where: { id: conversation.id }, data: { updatedAt: new Date() } })
        : await tx.chatConversation.create({ data: { userId: user.id, titre: userMessage.slice(0, 80) } });
      const userMessageRecord = await tx.chatMessage.create({ data: { conversationId: activeConversation.id, role: "USER", contenu: userMessage } });
      const assistantMessageRecord = await tx.chatMessage.create({ data: { conversationId: activeConversation.id, role: "ASSISTANT", contenu: result.text } });
      return { conversationId: activeConversation.id, messages: [userMessageRecord, assistantMessageRecord] };
    });
    usageStatus = "success";
    return NextResponse.json({ reply: result.text, conversationId: saved.conversationId, messages: saved.messages.map(toMessage), ...(planEvents ? { planEvents } : {}) });
  } catch (error) {
    if (error instanceof Error && error.message === "GEMINI_NOT_CONFIGURED") {
      return NextResponse.json({ error: "Configurez GEMINI_API_KEY dans .env pour activer l'assistant, puis redémarrez le serveur." }, { status: 503 });
    }
    return NextResponse.json({ error: "Impossible de contacter Gemini. Réessayez." }, { status: 502 });
  } finally {
    await prisma.aIUsage.create({ data: { userId: user.id, type: "chat", status: usageStatus } })
      .catch(error => console.error("Assistant usage could not be recorded", error));
  }
}
