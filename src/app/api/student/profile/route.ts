import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { ENGINEERING_SPECIALTIES, isEngineeringSpecialty } from "@/lib/engineeringSpecialties";
import { prisma } from "@/lib/prisma";
import { isBacTrack, validBacAverage, validBacScore } from "@/lib/bacTracks";

export async function POST(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  if (!body || !["bac", "ingenieur"].includes(body.profile)) return NextResponse.json({ error: "Choisissez votre catégorie." }, { status: 400 });
  if (body.profile === "ingenieur" && ![1, 2, 3].includes(body.studyYear)) {
    return NextResponse.json({ error: "Choisissez la 1re, 2e ou 3e année." }, { status: 400 });
  }
  if (body.profile === "bac" && typeof body.bacObtained !== "boolean") {
    return NextResponse.json({ error: "Indiquez si vous avez obtenu le bac." }, { status: 400 });
  }
  const studyYear = body.profile === "ingenieur" ? body.studyYear : null;
  if (body.profile === "bac" && !isBacTrack(body.bacTrack)) {
    return NextResponse.json({ error: "Choisissez votre parcours du baccalauréat." }, { status: 400 });
  }
  const bacTrack = body.profile === "bac" && isBacTrack(body.bacTrack) ? body.bacTrack : null;
  const bacObtained = body.profile === "bac" ? body.bacObtained : null;
  if (bacObtained && (!validBacAverage(body.bacAverage) || !validBacScore(body.bacScore))) {
    return NextResponse.json({ error: "Saisissez une moyenne entre 10 et 20 et un score supérieur à 0 et inférieur ou égal à 400." }, { status: 400 });
  }
  const bacAverage = bacObtained ? body.bacAverage : null;
  const bacScore = bacObtained ? body.bacScore : null;
  const directSpecialty = body.profile === "ingenieur" && studyYear >= 2;
  if (directSpecialty && !isEngineeringSpecialty(body.specialty)) {
    return NextResponse.json({ error: "Choisissez votre spécialité avant d'accéder au site." }, { status: 400 });
  }
  await prisma.$transaction(async tx => {
    let filiereId: number | null | undefined;
    if (directSpecialty) {
      const specialty = ENGINEERING_SPECIALTIES.find(s => s.id === body.specialty)!;
      const filiere = await tx.filiere.upsert({ where: { slug: specialty.id }, update: {}, create: { slug: specialty.id, nom: specialty.name } });
      filiereId = filiere.id;
    } else if (body.profile === "ingenieur" || user.studyProfile !== body.profile) filiereId = null;
    await tx.user.update({ where: { id: user.id }, data: { studyProfile: body.profile, studyYear, bacObtained, bacTrack, bacAverage, bacScore, filiereId } });
  });
  return NextResponse.json({ profile: body.profile, studyYear, bacObtained, bacTrack, bacAverage, bacScore });
}
