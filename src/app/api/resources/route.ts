import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { curriculumResources, resourceSelect, serializeResource, studentResources } from "@/lib/resources";
import { quizAudienceProfile } from "@/lib/quizzes/audiences";

export async function GET(request: Request) {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  const audience = new URL(request.url).searchParams.get("audience");
  const preview = user.role === "ADMIN" && audience ? quizAudienceProfile(audience) : null;
  if (user.role === "ADMIN" && audience && !preview) return NextResponse.json({ error: "Parcours introuvable." }, { status: 404 });
  const [resources, removals] = await Promise.all([prisma.resource.findMany({
    where: preview ? curriculumResources(preview) : user.role === "ADMIN" ? {} : studentResources(user),
    select: resourceSelect,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  }), prisma.revisionDocumentRemoval.findMany({ select: { key: true } })]);
  return NextResponse.json({ resources: resources.map(serializeResource), removedRevisionKeys: removals.map(item => item.key) }, { headers: { "Cache-Control": "private, no-store" } });
}
