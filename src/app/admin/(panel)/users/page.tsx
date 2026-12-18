"use client";

import AdminUsersPage from "@/components/admin/AdminUsersPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <AdminUsersPage isDark={isDark} />;
}
