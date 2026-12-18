"use client";

import { useEffect, useState } from "react";

export type SessionUser = { id: number; nom: string; email: string; photoUrl?: string | null; role: "ADMIN" | "ETUDIANT"; studyProfile: "bac" | "ingenieur" | null; studyYear: number | null; specialty: string | null; orientationRecommendation?: string | null; bacObtained: boolean | null; bacAverage?: number | null; bacScore?: number | null; bacTrack?: string | null };

// Lit l'utilisateur connecté via GET /api/auth/me (cookie httpOnly "session")
export function useSession() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadUser = () => fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!cancelled) { setUser(d?.user ?? null); setLoading(false); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    const onUserUpdated = () => { void loadUser(); };
    window.addEventListener("session-user-updated", onUserUpdated);
    void loadUser();
    return () => { cancelled = true; window.removeEventListener("session-user-updated", onUserUpdated); };
  }, []);

  return { user, loading };
}

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST" });
}
