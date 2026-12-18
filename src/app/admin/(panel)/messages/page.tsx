"use client";

import AdminMessagesPage from "@/components/admin/AdminMessagesPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <AdminMessagesPage isDark={isDark} />;
}
