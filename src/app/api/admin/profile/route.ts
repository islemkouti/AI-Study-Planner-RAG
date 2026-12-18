import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getAdmin() {
  const session = await readSession();
  return session?.role === "ADMIN" ? session : null;
}

export async function GET() {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Accès réservé aux administrateurs." }, { status: 403 });
  return NextResponse.json({ profile: { nom: admin.nom, email: admin.email } });
}

export async function PATCH(request: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Accès réservé aux administrateurs." }, { status: 403 });

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  const nom = typeof body.nom === "string" ? body.nom.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (nom.length < 2 || nom.length > 100) return NextResponse.json({ error: "Le nom doit contenir entre 2 et 100 caractères." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });

  try {
    const user = await prisma.user.update({ where: { id: admin.id }, data: { nom, email }, select: { id: true, nom: true, email: true, role: true } });
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "Cette adresse email est déjà utilisée." }, { status: 409 });
    console.error("Admin profile update failed", error);
    return NextResponse.json({ error: "Impossible de sauvegarder le profil." }, { status: 500 });
  }
}
