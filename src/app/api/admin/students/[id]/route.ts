import { studentActivitySelect, studentActivityStatus } from "@/lib/studentActivityStatus";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { readSession } from "@/lib/auth";
import { adminStudentPath, findAdminStudentLevel, studentPathSelect } from "@/lib/adminStudentPath";

type Context = { params: Promise<{ id: string }> };

async function authorize() {
  const session = await readSession();
  return session?.role === "ADMIN" ? null : NextResponse.json({ error: "Accès réservé aux administrateurs." }, { status: 403 });
}

function parseId(value: string) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, { params }: Context) {
  const denied = await authorize();
  if (denied) return denied;
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Étudiant introuvable." }, { status: 404 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if ("active" in body || "actif" in body || "status" in body) {
    return NextResponse.json({ error: "Le statut du compte est en lecture seule." }, { status: 403 });
  }
  const data: Prisma.UserUpdateInput = {};
  if ("name" in body) {
    if (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 100) return NextResponse.json({ error: "Nom invalide." }, { status: 400 });
    data.nom = body.name.trim();
  }
  if ("email" in body) {
    if (typeof body.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
    data.email = body.email.trim().toLowerCase();
  }
  const level = "levelKey" in body ? findAdminStudentLevel(body.levelKey) : undefined;
  if (("levelKey" in body && !level) || "level" in body) return NextResponse.json({ error: "Sélectionnez un parcours de la plateforme." }, { status: 400 });
  if (!level && Object.keys(data).length === 0) return NextResponse.json({ error: "Aucune modification fournie." }, { status: 400 });
  try {
    const student = await prisma.$transaction(async tx => {
      if (level) {
        const current = await tx.user.findUniqueOrThrow({ where: { id, role: "ETUDIANT" }, select: studentPathSelect });
        if (adminStudentPath(current).levelKey !== level.key || level.studyProfile === null) {
          data.studyProfile = level.studyProfile;
          data.studyYear = level.studyYear;
          data.bacTrack = level.bacTrack;
          data.niveau = null;
          if (level.studyProfile !== "bac" || current.studyProfile !== "bac") {
            data.bacObtained = null;
            data.bacAverage = null;
            data.bacScore = null;
          } else if (current.bacTrack !== level.bacTrack) {
            data.bacScore = null;
          }
          if (level.specialty) {
            const specialty = await tx.filiere.upsert({
              where: { slug: level.specialty.id }, update: {}, create: { slug: level.specialty.id, nom: level.specialty.name },
            });
            data.filiere = { connect: { id: specialty.id } };
          } else {
            data.filiere = { disconnect: true };
          }
        }
      }
      return tx.user.update({ where: { id, role: "ETUDIANT" }, data, select: { id: true, nom: true, email: true, ...studentPathSelect, ...studentActivitySelect } });
    });
    return NextResponse.json({ student: { id: student.id, name: student.nom, email: student.email, ...adminStudentPath(student), ...studentActivityStatus(student, new Date()) } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "Cette adresse email est déjà utilisée." }, { status: 409 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return NextResponse.json({ error: "Étudiant introuvable." }, { status: 404 });
    console.error("Admin student update failed", error);
    return NextResponse.json({ error: "Impossible de modifier l'étudiant." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const denied = await authorize();
  if (denied) return denied;
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Étudiant introuvable." }, { status: 404 });
  try {
    await prisma.user.delete({ where: { id, role: "ETUDIANT" } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return NextResponse.json({ error: "Étudiant introuvable." }, { status: 404 });
    console.error("Admin student delete failed", error);
    return NextResponse.json({ error: "Impossible de supprimer l'étudiant." }, { status: 500 });
  }
}
