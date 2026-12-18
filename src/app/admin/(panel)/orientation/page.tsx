"use client";

import AdminOrientationPage from "@/components/admin/AdminOrientationPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <AdminOrientationPage isDark={isDark} />;
}
