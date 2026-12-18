"use client";

import { hasStudyLevel } from "@/lib/studyProfiles";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { useTheme } from "@/components/ThemeProvider";
import { useSession, logout } from "@/lib/useSession";
import { PAGE_PATHS, pageFromPath } from "@/lib/routes";
import type { Page } from "@/lib/types";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isDark, toggleDark } = useTheme();
  const { user, loading } = useSession();

  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
    else if (!loading && user?.role === "ADMIN") router.replace("/admin");
    else if (!loading && user && !hasStudyLevel(user)) router.replace("/onboarding");
  }, [loading, user, router]);

  if (loading || !user || !hasStudyLevel(user) || user.role === "ADMIN") return <div className="p-8 text-sm text-slate-500">Chargement…</div>;

  return (
    <AppShell
      page={pageFromPath(pathname)}
      onNavigate={(p: Page) => router.push(PAGE_PATHS[p])}
      isDark={isDark}
      onToggleDark={toggleDark}
      user={user}
      onLogout={async () => { await logout(); router.push("/"); }}
    >
      {children}
    </AppShell>
  );
}
