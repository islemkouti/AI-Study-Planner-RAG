"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { useTheme } from "@/components/ThemeProvider";
import { useSession, logout, type SessionUser } from "@/lib/useSession";
import { ADMIN_PATHS, adminPageFromPath } from "@/lib/routes";
import type { AdminPage } from "@/lib/types";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isDark, toggleDark } = useTheme();
  const { user, loading } = useSession();
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/admin/login");
  }, [loading, isAdmin, router]);

  if (loading || !isAdmin) return <div className="p-8 text-sm text-slate-500">Chargement…</div>;

  return (
    <AdminShell
      adminPage={adminPageFromPath(pathname)}
      onNavigate={(p: AdminPage) => router.push(ADMIN_PATHS[p])}
      isDark={isDark}
      user={user as SessionUser}
      onToggleDark={toggleDark}
      onLogout={async () => { await logout(); router.push("/"); }}
    >
      {children}
    </AdminShell>
  );
}
