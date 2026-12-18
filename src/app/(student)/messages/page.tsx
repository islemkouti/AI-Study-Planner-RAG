"use client";

import MessagesPage from "@/components/pages/MessagesPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <MessagesPage isDark={isDark} />;
}
