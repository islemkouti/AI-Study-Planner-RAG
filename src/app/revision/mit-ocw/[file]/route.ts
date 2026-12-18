import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { engineeringRevisionResources, firstYearRevisionResources } from "@/lib/engineeringRevisionResources";
import { prisma } from "@/lib/prisma";
import { quizAudienceProfile } from "@/lib/quizzes/audiences";
import { revisionResourceKey } from "@/lib/revisionDocuments";
import { hasStudyLevel, subjectsForProfile } from "@/lib/studyProfiles";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  const profile = user.role === "ADMIN" ? quizAudienceProfile(new URL(request.url).searchParams.get("audience") ?? "") : user;
  const { file } = await params;
  if (!profile || !hasStudyLevel(profile) || profile.studyProfile !== "ingenieur" || !/^[a-z0-9-]+\.pdf$/.test(file)) {
    return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
  }
  const subjects = subjectsForProfile(profile.studyProfile, profile.studyYear, profile.bacTrack, profile.specialty);
  const catalogue = profile.studyYear === 1 ? firstYearRevisionResources : engineeringRevisionResources;
  const resource = catalogue.find(item => item.pdf === `/revision/mit-ocw/${file}` && subjects.some(subject => subject.id === item.subjectId));
  if (!resource || await prisma.revisionDocumentRemoval.findUnique({ where: { key: revisionResourceKey(resource) } })) {
    return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
  }
  const pdf = await readFile(join(process.cwd(), "data", "revision", "mit-ocw", file));
  return new Response(new Uint8Array(pdf), { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename="${file}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
