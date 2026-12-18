"use client";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/useSession";
import type { DashboardData } from "@/lib/studyActivityMetrics";

export function useStudentDashboard() {
  return useStudentActivityData<DashboardData>("/api/student/dashboard", "Impossible de charger votre tableau de bord.");
}

export function useStudentStatistics() {
  return useStudentActivityData<Pick<DashboardData, "statistics" | "badges" | "currentStreak" | "bestStreak">>(
    "/api/student/statistics", "Impossible de charger vos statistiques.",
  );
}

function useStudentActivityData<T>(endpoint: string, errorMessage: string) {
  const { user } = useSession();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    setData(null);
    if (!user?.id) return;
    let disposed = false;
    let version = 0;
    const refresh = async () => {
      const current = ++version;
      try {
        const response = await fetch(endpoint, { cache: "no-store" });
        if (!response.ok) throw new Error(errorMessage);
        const result: T = await response.json();
        if (!disposed && current === version) { setData(result); setError(""); }
      } catch (error) { if (!disposed && current === version) setError(error instanceof Error ? error.message : "Chargement impossible."); }
    };
    void refresh();
    const events = ["student-progress-updated", "study-plan-updated", "focus", "storage"];
    events.forEach(event => window.addEventListener(event, refresh));
    const timer = window.setInterval(refresh, 60000);
    return () => { disposed = true; window.clearInterval(timer); events.forEach(event => window.removeEventListener(event, refresh)); };
  }, [endpoint, errorMessage, user?.id, user?.studyProfile, user?.studyYear, user?.bacTrack, user?.specialty]);
  return { data, error, loading: !data && !error };
}
