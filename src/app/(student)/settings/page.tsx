"use client";

import SettingsPage from "@/components/pages/SettingsPage";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark, toggleDark } = useTheme();
  return <SettingsPage isDark={isDark} onToggleDark={toggleDark} />;
}
