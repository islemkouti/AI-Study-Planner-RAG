"use client";

import AssistantPage from "@/components/pages/AssistantPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <AssistantPage isDark={isDark} />;
}
