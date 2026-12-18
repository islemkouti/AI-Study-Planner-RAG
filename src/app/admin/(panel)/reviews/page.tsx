"use client";

import TestimonialsSection from "@/components/pages/TestimonialsSection";
import { useTheme } from "@/components/ThemeProvider";

export default function Page() {
  const { isDark } = useTheme();
  return <TestimonialsSection isDark={isDark} admin />;
}
