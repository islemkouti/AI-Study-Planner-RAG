import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

const STATE_COOKIE = "google_oauth_state";
const TESTIMONIAL_RETURN_COOKIE = "testimonial_auth_return";

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (form?.get("acceptedTerms") !== "yes") {
    return NextResponse.redirect(new URL("/auth#google-terms-required", request.url), 303);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/auth#google-not-configured", request.url), 303);
  }

  const state = randomBytes(32).toString("hex");
  const callbackUrl = new URL("/api/auth/google/callback", request.url).toString();
  const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleUrl.searchParams.set("client_id", clientId);
  googleUrl.searchParams.set("redirect_uri", callbackUrl);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("state", state);
  googleUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleUrl, 303);
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  if (new URL(request.url).searchParams.get("intent") === "testimonial") {
    response.cookies.set(TESTIMONIAL_RETURN_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });
  } else response.cookies.delete(TESTIMONIAL_RETURN_COOKIE);
  return response;
}
