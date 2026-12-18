import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });

  if (user.role === "ETUDIANT") {
    const [messages, admins] = await Promise.all([
      prisma.studentMessage.findMany({
        where: {
          OR: [
            { recipientId: user.id, sender: { role: "ADMIN" } },
            { senderId: user.id, recipient: { role: "ADMIN" } },
          ],
        },
        include: { sender: { select: { nom: true, role: true } }, recipient: { select: { id: true, nom: true, email: true } } },
        orderBy: { createdAt: "asc" },
        take: 200,
      }),
      prisma.user.findMany({ where: { role: "ADMIN", actif: true }, select: { id: true, nom: true }, orderBy: { nom: "asc" } }),
    ]);
    const unreadCount = messages.filter(message => message.recipientId === user.id && !message.readAt).length;
    return NextResponse.json({ messages, admins, unreadCount });
  }

  const [students, messages] = await Promise.all([
    prisma.user.findMany({ where: { role: "ETUDIANT", actif: true }, select: { id: true, nom: true, email: true }, orderBy: { nom: "asc" } }),
    prisma.studentMessage.findMany({ include: { sender: { select: { nom: true, role: true } }, recipient: { select: { id: true, nom: true, email: true } } }, orderBy: { createdAt: "desc" }, take: 500 }),
  ]);
  return NextResponse.json({ students, messages: messages.reverse() });
}

export async function PATCH(request: Request) {
  const user = await readSession();
  if (user?.role === "ADMIN") {
    const body = await request.json().catch(() => null);
    const ids: unknown = body?.ids;
    if (!Array.isArray(ids) || !ids.length || ids.length > 500 ||
        !ids.every(id => Number.isSafeInteger(id) && id > 0 && id <= 2_147_483_647)) {
      return NextResponse.json({ error: "Messages invalides." }, { status: 400 });
    }
    await prisma.studentMessage.updateMany({
      where: { id: { in: ids }, recipientId: user.id, sender: { role: "ETUDIANT" }, readAt: null },
      data: { readAt: new Date() },
    });
    return NextResponse.json({ success: true });
  }
  if (!user || user.role !== "ETUDIANT") return NextResponse.json({ error: "Accès non autorisé." }, { status: 403 });
  await prisma.studentMessage.updateMany({ where: { recipientId: user.id, sender: { role: "ADMIN" }, readAt: null }, data: { readAt: new Date() } });
  return NextResponse.json({ success: true });
}

export async function POST(request: Request) {
  const user = await readSession();
  if (!user) return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  let body: { recipientId?: unknown; contenu?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }
  const recipientId = Number(body.recipientId);
  const contenu = typeof body.contenu === "string" ? body.contenu.trim() : "";
  if (!Number.isInteger(recipientId) || recipientId < 1) return NextResponse.json({ error: "Choisissez un destinataire valide." }, { status: 400 });
  if (!contenu || contenu.length > 5000) return NextResponse.json({ error: "Le message doit contenir entre 1 et 5 000 caractères." }, { status: 400 });
  const recipientRole = user.role === "ADMIN" ? "ETUDIANT" : "ADMIN";
  const recipient = await prisma.user.findFirst({ where: { id: recipientId, role: recipientRole, actif: true }, select: { id: true } });
  if (!recipient) return NextResponse.json({ error: user.role === "ADMIN" ? "Étudiant introuvable ou inactif." : "Administrateur introuvable ou inactif." }, { status: 404 });
  const message = await prisma.studentMessage.create({ data: { senderId: user.id, recipientId, contenu }, include: { sender: { select: { nom: true, role: true } }, recipient: { select: { id: true, nom: true, email: true } } } });
  return NextResponse.json({ message }, { status: 201 });
}
