import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { ENGINEERING_SPECIALTIES } from "@/lib/engineeringSpecialties";
import { prisma } from "@/lib/prisma";
import { PROFILE_PHOTO_STORAGE_PREFIX, profilePhotoUrl } from "@/lib/profilePhoto";

export async function GET() {
  const user = await readSession();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  const [attempt, photo] = await Promise.all([
    user.studyProfile === "ingenieur" && user.studyYear === 1
    ? prisma.orientationAttempt.findFirst({
        where: { userId: user.id, completedAt: { not: null }, filiere: { slug: { in: ENGINEERING_SPECIALTIES.map(item => item.id) } } },
        orderBy: [{ completedAt: "desc" }, { id: "desc" }],
        select: { filiere: { select: { slug: true } } },
      })
    : null,
    prisma.user.findFirst({ where: { id: user.id, photo: { startsWith: PROFILE_PHOTO_STORAGE_PREFIX } }, select: { updatedAt: true } }),
  ]);
  return NextResponse.json({ user: {
    ...user, orientationRecommendation: attempt?.filiere?.slug ?? null,
    photoUrl: photo ? profilePhotoUrl(user.id, photo.updatedAt) : null,
  } }, { headers: { "Cache-Control": "private, no-store" } });
}
