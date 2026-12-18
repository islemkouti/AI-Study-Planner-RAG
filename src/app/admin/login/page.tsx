"use client";

import { useRouter } from "next/navigation";
import AdminLoginPage from "@/components/admin/AdminLoginPage";

export default function Page() {
  const router = useRouter();
  return <AdminLoginPage onAuth={() => router.push("/admin")} onBack={() => router.push("/auth")} />;
}
