"use client";

import QuizPage from "@/components/pages/QuizPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <QuizPage isDark={isDark} />;
}
