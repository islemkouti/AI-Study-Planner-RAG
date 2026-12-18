import { NextResponse } from "next/server";
import sharp from "sharp";
import { readSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PROFILE_PHOTO_MAX_BYTES, PROFILE_PHOTO_STORAGE_PREFIX, PROFILE_PHOTO_TYPES, profilePhotoUrl } from "@/lib/profilePhoto";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Accès non autorisé." }, { status: 401, headers });
  const account = await prisma.user.findUnique({ where: { id: session.id }, select: { photo: true } });
  if (!account?.photo?.startsWith(PROFILE_PHOTO_STORAGE_PREFIX)) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404, headers });
  }
  return new Response(new Uint8Array(Buffer.from(account.photo.slice(PROFILE_PHOTO_STORAGE_PREFIX.length), "base64")), {
    headers: { ...headers, "Content-Type": "image/webp", "X-Content-Type-Options": "nosniff" },
  });
}

export async function PUT(request: Request) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Accès non autorisé." }, { status: 401, headers });

  const type = request.headers.get("content-type") ?? "";
  if (!PROFILE_PHOTO_TYPES.includes(type)) {
    return NextResponse.json({ error: "Choisissez une image JPG, PNG ou WebP." }, { status: 415, headers });
  }
  if (Number(request.headers.get("content-length")) > PROFILE_PHOTO_MAX_BYTES) {
    return NextResponse.json({ error: "La photo doit faire 5 Mo maximum." }, { status: 413, headers });
  }
  const reader = request.body?.getReader();
  if (!reader) return NextResponse.json({ error: "Choisissez une photo." }, { status: 400, headers });

  const chunks: Uint8Array[] = [];
  let size = 0;
  let normalized: Buffer;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > PROFILE_PHOTO_MAX_BYTES) {
        await reader.cancel();
        return NextResponse.json({ error: "La photo doit faire 5 Mo maximum." }, { status: 413, headers });
      }
      chunks.push(value);
    }
    const image = sharp(Buffer.concat(chunks), { limitInputPixels: 32_000_000 });
    const { format, pages } = await image.metadata();
    if (!format || `image/${format}` !== type || (pages ?? 1) > 1) throw new Error("Unsupported image");
    normalized = await image.rotate().resize(384, 384, { fit: "cover", position: "centre" }).webp({ quality: 84 }).toBuffer();
  } catch {
    return NextResponse.json({ error: "Cette image ne peut pas être ouverte. Choisissez une photo JPG, PNG ou WebP valide." }, { status: 400, headers });
  }
  const account = await prisma.user.update({
    where: { id: session.id },
    data: { photo: PROFILE_PHOTO_STORAGE_PREFIX + normalized.toString("base64") },
    select: { updatedAt: true },
  });
  return NextResponse.json({ photoUrl: profilePhotoUrl(session.id, account.updatedAt) }, { headers });
}

export async function DELETE() {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Accès non autorisé." }, { status: 401, headers });
  await prisma.user.update({ where: { id: session.id }, data: { photo: null }, select: { id: true } });
  return NextResponse.json({ photoUrl: null }, { headers });
}
