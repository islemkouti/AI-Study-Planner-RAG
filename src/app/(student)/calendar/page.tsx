"use client";

import { useRouter } from "next/navigation";
import CalendarPage from "@/components/pages/CalendarPage";
import { useTheme } from "@/components/ThemeProvider";
import { PAGE_PATHS } from "@/lib/routes";

export default function Page() {
  const router = useRouter();
  const { isDark } = useTheme();
  return <CalendarPage isDark={isDark} onNavigate={page => router.push(PAGE_PATHS[page])} />;
}
