"use client";

import AdminQuizPage from "@/components/admin/AdminQuizPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <AdminQuizPage isDark={isDark} />;
}
