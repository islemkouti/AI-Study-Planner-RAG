import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Connectez-vous avec un compte étudiant." }, { status: 401 });

  const id = Number((await params).id);
  const body = await request.json().catch(() => null);
  const name = user.nom.trim();
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
  if (!name || name.length > 100 || text.length < 10 || text.length > 500) {
    return NextResponse.json({ error: "Vérifiez votre nom de profil (100 caractères max.) et votre avis (10 à 500 caractères)." }, { status: 400 });
  }

  const result = await prisma.testimonial.updateMany({ where: { id, userId: user.id }, data: { name, text } });
  if (!result.count) return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
  return NextResponse.json({ testimonial: { id, userId: user.id, name, text } });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Connectez-vous pour supprimer un avis." }, { status: 401 });

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
  const where = user.role === "ADMIN" ? { id } : { id, userId: user.id };
  const result = await prisma.testimonial.deleteMany({ where });
  if (!result.count) return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
  return NextResponse.json({ success: true });
}
