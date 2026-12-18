import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [testimonials, user] = await Promise.all([
      prisma.testimonial.findMany({
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, text: true, userId: true, createdAt: true },
      }),
      readSession(),
    ]);
    return NextResponse.json({
      testimonials,
      userId: user?.role === "ETUDIANT" ? user.id : null,
      userName: user?.role === "ETUDIANT" ? user.nom : null,
    });
  } catch (error) {
    console.error("Testimonials list failed", error);
    return NextResponse.json({ error: "Impossible de charger les avis." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await readSession();
  if (!user || user.role !== "ETUDIANT") {
    return NextResponse.json({ error: "Connectez-vous avec un compte étudiant pour publier un avis." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const name = user.nom.trim();
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!name || name.length > 100 || text.length < 10 || text.length > 500) {
    return NextResponse.json({ error: "Vérifiez votre nom de profil (100 caractères max.) et votre avis (10 à 500 caractères)." }, { status: 400 });
  }

  try {
    const testimonial = await prisma.testimonial.create({
      data: { userId: user.id, name, school: "", text },
      select: { id: true, userId: true, name: true, text: true, createdAt: true },
    });
    return NextResponse.json({ testimonial }, { status: 201 });
  } catch (error) {
    console.error("Testimonial create failed", error);
    return NextResponse.json({ error: "Impossible d'enregistrer votre avis." }, { status: 500 });
  }
}
