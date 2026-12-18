"use client";

import { hasStudyLevel } from "@/lib/studyProfiles";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import AuthPage from "@/components/pages/AuthPage";

export default function Auth() {
  return <Suspense><AuthForm /></Suspense>;
}

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reviewIntent = searchParams.get("intent") === "testimonial";
  const forgotPassword = searchParams.has("forgot");
  const [mode, setMode] = useState<"login" | "signup">("signup");
  useEffect(() => {
    if (forgotPassword || window.location.hash === "#login" || reviewIntent) setMode("login");
  }, [forgotPassword, reviewIntent]);
  return (
    <AuthPage
      mode={mode}
      googleAction={reviewIntent ? "/api/auth/google?intent=testimonial" : "/api/auth/google"}
      onModeChange={setMode}
      onAuth={(user) => {
        if (user.role === "ADMIN") {
          router.push("/admin");
        } else if (reviewIntent) {
          router.push("/?testimonial=add#testimonials");
        } else if (!hasStudyLevel(user)) {
          router.push("/onboarding");
        } else {
          router.push("/dashboard");
        }
      }}
    />
  );
}
