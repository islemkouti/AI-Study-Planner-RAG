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
  const { email, password } = body as Record<string, unknown>;
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return NextResponse.json({ error: "Veuillez renseigner votre email et votre mot de passe." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() }, include: { filiere: true } });
  if (!user || !user.actif || !(await bcrypt.compare(password, user.motDePasse))) {
    return NextResponse.json({ error: "Email ou mot de passe incorrect." }, { status: 401 });
  }

  const session = await createSession(user.id);
  const response = NextResponse.json({
    user: { id: user.id, nom: user.nom, email: user.email, role: user.role, studyProfile: user.studyProfile, studyYear: user.studyYear, specialty: user.filiere?.slug ?? null, bacObtained: user.bacObtained },
  });
  setSessionCookie(response, session.id, session.expiresAt);
  return response;
}
