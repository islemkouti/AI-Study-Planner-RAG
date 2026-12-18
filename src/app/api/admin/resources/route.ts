import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resourceSelect, serializeResource } from "@/lib/resources";
import { MAX_RESOURCE_BYTES, UPLOAD_TYPES } from "@/lib/resourceTypes";

export async function GET() {
  if ((await readSession())?.role !== "ADMIN") return NextResponse.json({ error: "Accès réservé." }, { status: 403 });
  const [resources, subjects] = await Promise.all([
    prisma.resource.findMany({ select: resourceSelect, orderBy: [{ createdAt: "desc" }, { id: "desc" }] }),
    prisma.subject.findMany({
      orderBy: [{ nom: "asc" }, { slug: "asc" }],
      select: { id: true, slug: true, nom: true, active: true, chapters: { orderBy: { ordre: "asc" }, select: { id: true, nom: true } } },
    }),
  ]);
  return NextResponse.json({ resources: resources.map(serializeResource), subjects });
}

export async function POST(request: Request) {
  const user = await readSession();
  if (user?.role !== "ADMIN") return NextResponse.json({ error: "Accès réservé." }, { status: 403 });
  if (Number(request.headers.get("content-length")) > MAX_RESOURCE_BYTES + 64 * 1024) {
    return NextResponse.json({ error: "La taille maximale est de 10 Mo." }, { status: 413 });
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const type = UPLOAD_TYPES.find(item => item === form?.get("type"));
  const subjectId = Number(form?.get("subjectId"));
  const chapterValue = form?.get("chapterId");
  const chapterId = chapterValue ? Number(chapterValue) : null;
  if (!(file instanceof File) || file.size === 0 || !type || !Number.isInteger(subjectId) || subjectId < 1 || subjectId > 2147483647 ||
    (chapterId !== null && (!Number.isInteger(chapterId) || chapterId < 1 || chapterId > 2147483647))) {
    return NextResponse.json({ error: "Sélectionnez un fichier, un type et une matière." }, { status: 400 });
  }
  if (file.size > MAX_RESOURCE_BYTES) return NextResponse.json({ error: "La taille maximale est de 10 Mo." }, { status: 413 });

  const filename = file.name.split(/[\\/]/).pop()!.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 240);
  const extension = filename.split(".").pop()?.toLowerCase();
  const content = Buffer.from(await file.arrayBuffer());
  const mimeType = extension === "pdf" && content.subarray(0, 5).toString() === "%PDF-" ? "application/pdf"
    : extension === "doc" && content.subarray(0, 8).toString("hex") === "d0cf11e0a1b11ae1" ? "application/msword"
    : extension === "docx" && content.subarray(0, 4).toString("hex") === "504b0304" ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    : null;
  if (!mimeType) return NextResponse.json({ error: "Choisissez un fichier PDF, DOC ou DOCX valide." }, { status: 400 });
  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, active: true, ...(chapterId && { chapters: { some: { id: chapterId, active: true } } }) },
    select: { id: true },
  });
  if (!subject) return NextResponse.json({ error: "La matière ou le chapitre est introuvable." }, { status: 400 });

  const resource = await prisma.resource.create({
    data: {
      titre: filename.slice(0, filename.lastIndexOf(".")).trim() || filename,
      url: "", type, subjectId, chapterId, createdById: user.id,
      nomFichier: filename, mimeType, tailleOctets: BigInt(file.size), contenu: content,
    },
    select: resourceSelect,
  });
  return NextResponse.json({ resource: serializeResource(resource) }, { status: 201 });
}
