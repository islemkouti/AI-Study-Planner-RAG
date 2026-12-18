"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import OnboardingPage from "@/components/pages/OnboardingPage";
import { useSession } from "@/lib/useSession";

export default function Onboarding() {
  const router = useRouter();
  const { user, loading } = useSession();
  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
    else if (!loading && user?.role === "ADMIN") router.replace("/admin");
  }, [user, loading, router]);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("testimonial") === "add") {
      sessionStorage.setItem("open-testimonial-after-auth", "1");
    }
  }, []);
  if (loading || !user || user.role === "ADMIN") return <p className="p-8 text-slate-500">Chargement…</p>;
  return <OnboardingPage onComplete={() => router.push("/availability")} onEnter={() => router.push("/dashboard")} />;
}
