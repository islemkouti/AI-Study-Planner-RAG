import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasStudyLevel, subjectsForProfile } from "@/lib/studyProfiles";

export async function POST(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT" || !hasStudyLevel(user)) {
    return NextResponse.json({ detail: "Connecte-toi avec un compte étudiant." }, { status: 401 });
  }
  const subjectId = new URL(request.url).searchParams.get("subject");
  const subject = subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty)
    .find(item => item.id === subjectId);
  if (!subject) return NextResponse.json({ detail: "Matière non accessible." }, { status: 403 });

  const data = await request.json().catch(() => null);
  const { title, description, minutes, priority, start, sources } = data ?? {};
  const debut = new Date(typeof start === "string" ? start : "");
  const fin = new Date(debut.getTime() + minutes * 60_000);
  if (typeof title !== "string" || !title.trim() || title.length > 120 ||
      typeof description !== "string" || !description.trim() || description.length > 1000 ||
      !Number.isInteger(minutes) || minutes < 5 || minutes > 120 ||
      !["basse", "normale", "haute"].includes(priority) ||
      !Number.isFinite(debut.getTime()) || debut.getTime() < Date.now() ||
      debut.getUTCHours() < 8 || fin.getUTCDate() !== debut.getUTCDate() || fin.getUTCHours() >= 21 ||
      !Array.isArray(sources) || !sources.length || sources.length > 8 ||
      !sources.every(id => typeof id === "string" && /^[0-9a-f]{32}$/.test(id))) {
    return NextResponse.json({ detail: "Vérifie les champs et choisis un créneau à venir entre 8 h et 21 h (UTC)." }, { status: 400 });
  }
  const token = process.env.STUDYVERIFY_INTERNAL_TOKEN;
  if (!token) return NextResponse.json({ detail: "Le service StudyVerify doit être configuré." }, { status: 503 });
  try {
    const scope = createHash("sha256").update(JSON.stringify([user.id, subjectId])).digest("hex");
    const response = await fetch(new URL("/api/rag/documents", process.env.STUDYVERIFY_URL ?? "http://127.0.0.1:8000"), {
      headers: { "X-StudyVerify-Token": token, "X-StudyVerify-Scope": scope },
      signal: AbortSignal.timeout(5000), cache: "no-store", redirect: "error",
    });
    if (!response.ok) throw new Error("Documents indisponibles");
    const documents: { id: string }[] = await response.json();
    if (sources.some(id => !documents.some(document => document.id === id))) {
      return NextResponse.json({ detail: "Une source a été supprimée ou n’est plus accessible." }, { status: 409 });
    }
  } catch {
    return NextResponse.json({ detail: "Impossible de vérifier les sources StudyVerify." }, { status: 503 });
  }

  const session = await prisma.studySession.create({
    data: {
      userId: user.id, titre: subject.name, debut, fin,
      notes: JSON.stringify({ origin: "studyverify", chapter: title.trim(), type: "révision",
        description: description.trim(), priority, subjectId, sources: [...new Set<string>(sources)] }),
    },
  });
  return NextResponse.json({ id: session.id }, { status: 201 });
}
