import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!/^[a-f0-9]{64}$/.test(token)) return NextResponse.json({ error: "Ce lien de réinitialisation est invalide ou expiré." }, { status: 400 });
  if (password.length < 8 || password.length > 128) return NextResponse.json({ error: "Le mot de passe doit contenir entre 8 et 128 caractères." }, { status: 400 });

  try {
    const resetToken = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!resetToken || resetToken.expiresAt <= new Date()) {
      if (resetToken) await prisma.passwordResetToken.deleteMany({ where: { id: resetToken.id } });
      return NextResponse.json({ error: "Ce lien de réinitialisation est invalide ou expiré." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    let tokenConsumed = false;
    await prisma.$transaction(async transaction => {
      const consumed = await transaction.passwordResetToken.deleteMany({ where: { id: resetToken.id, expiresAt: { gt: new Date() } } });
      if (!consumed.count) return;
      tokenConsumed = true;
      await transaction.user.update({ where: { id: resetToken.userId }, data: { motDePasse: passwordHash } });
      await transaction.passwordResetToken.deleteMany({ where: { userId: resetToken.userId } });
      await transaction.session.deleteMany({ where: { userId: resetToken.userId } });
    });
    if (!tokenConsumed) return NextResponse.json({ error: "Ce lien de réinitialisation est invalide ou expiré." }, { status: 400 });
    return NextResponse.json({ message: "Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter." });
  } catch (error) {
    console.error("Password reset failed", error);
    return NextResponse.json({ error: "Impossible de réinitialiser le mot de passe pour le moment." }, { status: 500 });
  }
}
