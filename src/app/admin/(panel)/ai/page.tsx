"use client";

import AdminAIPage from "@/components/admin/AdminAIPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <AdminAIPage isDark={isDark} />;
}
