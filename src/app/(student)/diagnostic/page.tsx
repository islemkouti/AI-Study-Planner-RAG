"use client";

import { useRouter } from "next/navigation";
import DiagnosticPage from "@/components/pages/DiagnosticPage";
import { useTheme } from "@/components/ThemeProvider";
import { PAGE_PATHS } from "@/lib/routes";

export default function Page() {
  const router = useRouter();
  const { isDark } = useTheme();
  return <DiagnosticPage isDark={isDark} onNavigate={(p) => router.push(PAGE_PATHS[p])} />;
}
