"use client";

import ProgressPage from "@/components/pages/ProgressPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <ProgressPage isDark={isDark} />;
}
