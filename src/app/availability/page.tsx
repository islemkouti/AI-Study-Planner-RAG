"use client";

import { hasStudyLevel } from "@/lib/studyProfiles";

import { useRouter } from "next/navigation";
import AvailabilityPage from "@/components/pages/AvailabilityPage";
import { useEffect } from "react";
import { useSession } from "@/lib/useSession";

export default function Availability() {
  const router = useRouter();
  const { user, loading } = useSession();
  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
    else if (!loading && user?.role === "ADMIN") router.replace("/admin");
    else if (!loading && user && !hasStudyLevel(user)) router.replace("/onboarding");
  }, [loading, user, router]);
  if (loading || !user || !hasStudyLevel(user) || user.role === "ADMIN") return <p className="p-8 text-slate-500">Chargement…</p>;
  return <AvailabilityPage onGenerate={() => {
    if (sessionStorage.getItem("open-testimonial-after-auth") === "1") {
      sessionStorage.removeItem("open-testimonial-after-auth");
      router.push("/?testimonial=add#testimonials");
    } else {
      router.push("/dashboard");
    }
  }} />;
}
