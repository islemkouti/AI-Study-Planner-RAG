"use client";

import LibraryPage from "@/components/pages/LibraryPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <LibraryPage isDark={isDark} />;
}
