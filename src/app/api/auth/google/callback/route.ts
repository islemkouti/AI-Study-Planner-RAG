import { hasStudyLevel } from "@/lib/studyProfiles";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, setSessionCookie } from "@/lib/auth";

const STATE_COOKIE = "google_oauth_state";
const TESTIMONIAL_RETURN_COOKIE = "testimonial_auth_return";

type GoogleTokenResponse = { access_token?: string };
type GoogleProfile = { email?: string; email_verified?: boolean; name?: string };

function authRedirect(request: Request, fragment: string) {
  return NextResponse.redirect(new URL(`/auth#${fragment}`, request.url));
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const savedState = request.headers.get("cookie")?.match(/(?:^|;\s*)google_oauth_state=([^;]+)/)?.[1];
  const returnToTestimonials = request.headers.get("cookie")?.match(/(?:^|;\s*)testimonial_auth_return=([^;]+)/)?.[1] === "1";
  if (!code || !returnedState || !savedState || returnedState !== savedState) {
    return authRedirect(request, "google-error");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return authRedirect(request, "google-not-configured");

  try {
    const callbackUrl = new URL("/api/auth/google/callback", request.url).toString();
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      signal: AbortSignal.timeout(12_000),
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
    if (!tokenResponse.ok) {
      const failure = await tokenResponse.json().catch(() => null);
      if (failure?.error === "invalid_client") return authRedirect(request, "google-invalid-client");
      if (failure?.error === "invalid_grant") return authRedirect(request, "google-expired");
      return authRedirect(request, "google-error");
    }
    const token = await tokenResponse.json() as GoogleTokenResponse;
    if (!token.access_token) return authRedirect(request, "google-error");

    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      signal: AbortSignal.timeout(12_000),
      headers: { Authorization: `Bearer ${token.access_token}` },
      cache: "no-store",
    });
    if (!profileResponse.ok) return authRedirect(request, "google-error");
    const profile = await profileResponse.json() as GoogleProfile;
    const email = profile.email?.trim().toLowerCase();
    if (!email || profile.email_verified !== true) return authRedirect(request, "google-error");

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          nom: profile.name?.trim() || email.split("@")[0],
          email,
          motDePasse: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
        },
      });
    }
    if (!user.actif || user.role !== "ETUDIANT") return authRedirect(request, "google-error");

    const session = await createSession(user.id);
    let destination = "/?testimonial=add#testimonials";
    if (!returnToTestimonials) {
      const selectedFiliere = user.filiereId ? await prisma.filiere.findUnique({ where: { id: user.filiereId } }) : null;
      destination = hasStudyLevel({ ...user, specialty: selectedFiliere?.slug }) ? "/dashboard" : "/onboarding";
    }
    const response = NextResponse.redirect(new URL(destination, request.url));
    response.cookies.delete(STATE_COOKIE);
    response.cookies.delete(TESTIMONIAL_RETURN_COOKIE);
    setSessionCookie(response, session.id, session.expiresAt);
    return response;
  } catch (error) {
    if (error instanceof Error && (error.message === "fetch failed" || error.name === "TimeoutError")) {
      return authRedirect(request, "google-unreachable");
    }
    return authRedirect(request, "google-error");
  }
}
