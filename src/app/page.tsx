"use client";

import { useRouter } from "next/navigation";
import LandingPage from "@/components/pages/LandingPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Home() {
  const router = useRouter();
  const { isDark, toggleDark } = useTheme();
  return <LandingPage onStart={() => router.push("/auth")} onReviewSignIn={() => router.push("/auth?intent=testimonial")} isDark={isDark} onToggleDark={toggleDark} />;
}
