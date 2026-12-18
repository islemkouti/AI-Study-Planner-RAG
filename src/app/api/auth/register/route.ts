import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const { nom, email, password } = body as Record<string, unknown>;
  if (typeof nom !== "string" || nom.trim().length < 2 || nom.trim().length > 100) {
    return NextResponse.json({ error: "Veuillez saisir un nom valide." }, { status: 400 });
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Veuillez saisir une adresse email valide." }, { status: 400 });
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: "Le mot de passe doit contenir entre 8 et 128 caractères." }, { status: 400 });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail }, select: { id: true } });
  if (existing) return NextResponse.json({ error: "Cette adresse email est déjà utilisée." }, { status: 409 });

  const user = await prisma.user.create({
    data: {
      nom: nom.trim(),
      email: normalizedEmail,
      motDePasse: await bcrypt.hash(password, 12),
    },
    select: { id: true, nom: true, email: true, role: true, studyProfile: true, studyYear: true, bacObtained: true },
  });
  const session = await createSession(user.id);
  const response = NextResponse.json({ user });
  setSessionCookie(response, session.id, session.expiresAt);
  return response;
}
