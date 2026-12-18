import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if ((await readSession())?.role !== "ADMIN") return NextResponse.json({ error: "Accès réservé." }, { status: 403 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return NextResponse.json({ error: "Quiz introuvable." }, { status: 404 });
  const result = await prisma.quiz.deleteMany({ where: { id, generatedForId: null, audienceKey: { not: null } } });
  return result.count ? new Response(null, { status: 204 }) : NextResponse.json({ error: "Quiz introuvable." }, { status: 404 });
}
