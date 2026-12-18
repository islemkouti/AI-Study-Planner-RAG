import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { studentResources } from "@/lib/resources";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return NextResponse.json({ error: "Ressource introuvable." }, { status: 404 });
  const resource = await prisma.resource.findFirst({
    where: { id, ...(user.role === "ETUDIANT" && studentResources(user)) },
    select: { contenu: true, mimeType: true, nomFichier: true, url: true },
  });
  if (resource?.contenu) {
    const filename = resource.nomFichier || "document";
    const encoded = encodeURIComponent(filename).replace(/['()*]/g, char => "%" + char.charCodeAt(0).toString(16));
    return new Response(new Uint8Array(resource.contenu), { headers: {
      "Content-Type": resource.mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encoded}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    } });
  }
  if (resource?.url && /^https?:\/\//i.test(resource.url) && URL.canParse(resource.url)) return NextResponse.redirect(resource.url);
  return NextResponse.json({ error: "Fichier introuvable." }, { status: 404 });
}
