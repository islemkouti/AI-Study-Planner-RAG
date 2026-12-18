"use client";

import AdminDashboardPage from "@/components/admin/AdminDashboardPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <AdminDashboardPage isDark={isDark} />;
}
