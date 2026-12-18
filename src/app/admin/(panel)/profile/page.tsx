"use client";

import { useRouter } from "next/navigation";
import AdminProfilePage from "@/components/admin/AdminProfilePage";
import { useTheme } from "@/components/ThemeProvider";
import { logout } from "@/lib/useSession";

export default function Page() {
  const router = useRouter();
  const { isDark, toggleDark } = useTheme();
  return (
    <AdminProfilePage
      isDark={isDark}
      onToggleDark={toggleDark}
      onLogout={async () => { await logout(); router.push("/"); }}
    />
  );
}
