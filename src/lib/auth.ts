import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "session";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export async function createSession(userId: number) {
  const id = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await prisma.session.create({ data: { id: hashSessionId(id), userId, expiresAt } });
  return { id, expiresAt };
}

export async function readSession() {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return null;

  const session = await prisma.session.findUnique({
    where: { id: hashSessionId(id) },
    include: { user: { select: {
      id: true, nom: true, email: true, actif: true, role: true, studyProfile: true, studyYear: true,
      bacObtained: true, bacTrack: true, bacAverage: true, bacScore: true,
      filiere: { select: { slug: true } },
    } } },
  });
  if (!session || session.expiresAt <= new Date() || !session.user.actif) return null;

  return {
    id: session.user.id,
    nom: session.user.nom,
    email: session.user.email,
    studyProfile: session.user.studyProfile,
    studyYear: session.user.studyYear,
    specialty: session.user.studyProfile === "ingenieur" && session.user.studyYear === 1
      ? null : session.user.filiere?.slug ?? null,
    bacObtained: session.user.bacObtained,
    bacTrack: session.user.bacTrack,
    bacAverage: session.user.bacAverage,
    bacScore: session.user.bacScore,
    role: session.user.role === "ADMIN" ? "ADMIN" : "ETUDIANT",
  };
}

export function setSessionCookie(response: Response, id: string, expiresAt: Date) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=${id}; Path=/; HttpOnly; SameSite=Lax; Expires=${expiresAt.toUTCString()}${secure}`,
  );
}

export function clearSessionCookie(response: Response) {
  response.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
  );
}

export async function deleteCurrentSession() {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (id && /^[a-f0-9]{64}$/.test(id)) {
    await prisma.session.deleteMany({ where: { id: hashSessionId(id) } });
  }
}

function hashSessionId(id: string) {
  return createHash("sha256").update(id).digest("hex");
}
