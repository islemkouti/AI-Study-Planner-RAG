import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { canOrient } from "@/lib/studyProfiles";
import { validOrientationAnswers, orientationResults, isEngineeringSpecialty } from "@/lib/engineeringSpecialties";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  if (!canOrient(user)) return NextResponse.json({ error: "L’orientation est réservée aux titulaires du bac et aux étudiants de 1re année du cycle ingénieur." }, { status: 403 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  const answers: unknown = body?.answers;
  if (!validOrientationAnswers(user.studyProfile, answers)) {
    return NextResponse.json({ error: "Répondez à toutes les questions d’orientation." }, { status: 400 });
  }
  const results = orientationResults(user.studyProfile, answers);
  if (user.studyProfile === "ingenieur" && !isEngineeringSpecialty(body.specialty)) {
    return NextResponse.json({ error: "Comparez les résultats et choisissez une spécialité à explorer." }, { status: 400 });
  }
  const result = user.studyProfile === "ingenieur" && body.specialty
    ? results.find(r => r.id === body.specialty) : results[0];
  if (!result) return NextResponse.json({ error: "Spécialité invalide." }, { status: 400 });
  const specialty = result.id;
  await prisma.$transaction(async tx => {
    const filiere = await tx.filiere.upsert({ where: { slug: specialty }, update: {}, create: { slug: specialty, nom: result.name } });
    await tx.orientationAttempt.create({ data: { userId: user.id, filiereId: filiere.id, completedAt: new Date() } });
    if (user.studyProfile === "bac") {
      await tx.user.update({ where: { id: user.id }, data: { filiereId: filiere.id } });
    }
  });
  return NextResponse.json({ specialty });
}
