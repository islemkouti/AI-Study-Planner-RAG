import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { renderRevisionPdf, revisionDocument } from "@/lib/revisionPdf";
import { REVISION_PDF_TYPES } from "@/lib/revisionPdfLinks";
import { chaptersForProfile, hasStudyLevel, subjectsForProfile } from "@/lib/studyProfiles";
import { quizAudienceProfile } from "@/lib/quizzes/audiences";
import { COURSES } from "@/lib/courses";
import { prisma } from "@/lib/prisma";
import { courseDocumentKey, generatedDocumentKey } from "@/lib/revisionDocuments";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const user = await readSession();
  if (!user) {
    return NextResponse.json({ error: "Connectez-vous pour ouvrir ce support." }, { status: 401 });
  }
  const params = new URL(request.url).searchParams;
  const profile = user.role === "ADMIN" ? quizAudienceProfile(params.get("audience") ?? "") : user;
  if (!profile || !hasStudyLevel(profile)) return NextResponse.json({ error: "Choisissez votre parcours." }, { status: 403 });
  const subjectId = params.get("subject");
  const chapter = params.get("chapter") || undefined;
  const type = REVISION_PDF_TYPES.find(item => item === params.get("type"));
  const subjects = subjectsForProfile(profile.studyProfile, profile.studyYear, profile.bacTrack, profile.specialty);
  const subject = subjects.find(item => item.id === subjectId);
  const firstYear = profile.studyProfile === "ingenieur" && profile.studyYear === 1;
  const chapters = chaptersForProfile(profile.studyProfile, profile.studyYear, profile.bacTrack, profile.specialty);
  if (!firstYear || !subject || !type ||
      (chapter && !chapters[subject.id]?.some(item => item.name === chapter))) {
    return NextResponse.json({ error: "Ce support est introuvable dans votre parcours." }, { status: 404 });
  }

  const revision = revisionDocument(subject, type, chapter);
  if (!revision) return NextResponse.json({ error: "Ce PDF est indisponible." }, { status: 404 });
  const course = type === "COURS" && COURSES.find(item => item.subjectId === subject.id && item.chapter === chapter);
  const key = course ? courseDocumentKey(course.id) : generatedDocumentKey(subject.id, type, chapter);
  if (await prisma.revisionDocumentRemoval.findUnique({ where: { key } })) {
    return NextResponse.json({ error: "Ce document a été retiré." }, { status: 404 });
  }

  const pdf = await renderRevisionPdf(revision);
  const name = [type.toLowerCase(), subject.id, chapter].filter(Boolean).join("-")
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9-]+/gi, "-").toLowerCase();
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${name}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
