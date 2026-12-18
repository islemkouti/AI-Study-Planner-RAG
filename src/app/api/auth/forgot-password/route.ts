import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const TOKEN_TTL_MS = 30 * 60 * 1000;
const GENERIC_MESSAGE = "Si cette adresse correspond à un compte, un lien de réinitialisation va être envoyé.";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Veuillez saisir une adresse email valide." }, { status: 400 });
  }
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const requestUrl = new URL(request.url);
  const localPreview = process.env.NODE_ENV === "development" && ["localhost", "127.0.0.1", "[::1]"].includes(requestUrl.hostname);
  if ((!apiKey || !from) && !localPreview) {
    console.error("Password reset email is not configured (RESEND_API_KEY / RESEND_FROM_EMAIL).");
    return NextResponse.json({ error: "L'envoi des emails n'est pas configuré." }, { status: 503 });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, nom: true, actif: true } });
    if (!user || !user.actif) return NextResponse.json({ message: GENERIC_MESSAGE });

    const token = randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);
    const resetUrl = new URL("/auth/reset-password", !apiKey || !from ? requestUrl.origin : process.env.NEXT_PUBLIC_APP_URL?.trim() || requestUrl.origin);
    resetUrl.searchParams.set("token", token);
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);
    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
      prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash, expiresAt } }),
    ]);

    if (!apiKey || !from) {
      return NextResponse.json({ message: "Le lien de test est prêt. L’envoi d’e-mails est désactivé en local.", previewUrl: resetUrl.href });
    }

    const response = await fetch("https://api.resend.com/emails", {
      signal: AbortSignal.timeout(12_000),
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Réinitialisez votre mot de passe — AI Study Planner",
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#0f172a"><h1 style="color:#4f46e5">Réinitialiser votre mot de passe</h1><p>Bonjour ${escapeHtml(user.nom)},</p><p>Une demande de réinitialisation a été faite pour votre compte. Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe.</p><p style="margin:28px 0"><a href="${resetUrl}" style="background:#4f46e5;color:#fff;padding:13px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Choisir un nouveau mot de passe</a></p><p>Ce lien expire dans 30 minutes et ne peut être utilisé qu'une seule fois.</p><p>Si vous n'avez pas demandé cette modification, ignorez cet email.</p></div>`,
      }),
      cache: "no-store",
    }).catch(() => null);

    if (!response?.ok) {
      await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
      console.error("Password reset email delivery failed", response?.status ?? "network error");
      return NextResponse.json({ error: "Impossible d'envoyer l'email pour le moment." }, { status: 502 });
    }

    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (error) {
    console.error("Password reset request failed", error);
    return NextResponse.json({ error: "Impossible de traiter la demande pour le moment." }, { status: 500 });
  }
}
