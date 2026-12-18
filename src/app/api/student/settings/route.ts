import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const profileFields = { nom: true, email: true, filiere: { select: { nom: true } } } as const;

export async function GET() {
  const session = await readSession();
  if (!session || session.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: session.id }, select: profileFields });
  if (!user) return NextResponse.json({ error: "Compte introuvable." }, { status: 404 });
  return NextResponse.json({ profile: user });
}

export async function PATCH(request: Request) {
  const session = await readSession();
  if (!session || session.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  let body: { nom?: unknown; email?: unknown } | null;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  const nom = typeof body?.nom === "string" ? body.nom.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (nom.length < 2 || nom.length > 100) return NextResponse.json({ error: "Le nom doit contenir entre 2 et 100 caractères." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
  try {
    const user = await prisma.user.update({ where: { id: session.id }, data: { nom, email }, select: profileFields });
    return NextResponse.json({ profile: user });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "Cette adresse email est déjà utilisée." }, { status: 409 });
    return NextResponse.json({ error: "Impossible de sauvegarder le profil." }, { status: 500 });
  }
}
