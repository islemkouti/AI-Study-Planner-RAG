"use client";

import AdminResourcesPage from "@/components/admin/AdminResourcesPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <AdminResourcesPage isDark={isDark} />;
}
