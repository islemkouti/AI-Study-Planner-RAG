import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { COURSES } from "@/lib/courses";
import { engineeringRevisionResources, firstYearRevisionResources } from "@/lib/engineeringRevisionResources";
import { firstYearPractice } from "@/lib/firstYearPractice";
import { FIRST_YEAR_CHAPTERS } from "@/lib/firstYearCurriculum";
import { REVISION_PDF_TYPES } from "@/lib/revisionPdfLinks";
import { courseDocumentKey, generatedDocumentKey, revisionResourceKey } from "@/lib/revisionDocuments";

const knownKeys = new Set([
  ...COURSES.map(course => courseDocumentKey(course.id)),
  ...[...engineeringRevisionResources, ...firstYearRevisionResources, ...firstYearPractice].map(revisionResourceKey),
  ...Object.entries(FIRST_YEAR_CHAPTERS).flatMap(([subject, chapters]) =>
    chapters.flatMap(chapter => REVISION_PDF_TYPES.filter(type => type !== "COURS")
      .map(type => generatedDocumentKey(subject, type, chapter.name)))),
]);

export async function DELETE(request: Request) {
  if ((await readSession())?.role !== "ADMIN") {
    return NextResponse.json({ error: "Accès réservé aux administrateurs." }, { status: 403 });
  }
  const key = new URL(request.url).searchParams.get("key");
  if (!key || !knownKeys.has(key)) return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
  await prisma.revisionDocumentRemoval.upsert({ where: { key }, update: {}, create: { key } });
  return new Response(null, { status: 204 });
}
