"use client";

import { useEffect, useState } from "react";
import { subjectsForProfile, chaptersForProfile } from "@/lib/studyProfiles";
import { useSession } from "@/lib/useSession";

type Progress = { subjectId: string; chapter: string; progress: number; sessions: number };

export function useStudentProgress() {
  const { user } = useSession();
  const SUBJECTS = subjectsForProfile(user?.studyProfile ?? null, user?.studyYear, user?.bacTrack, user?.specialty);
  const CHAPTERS = chaptersForProfile(user?.studyProfile ?? null, user?.studyYear, user?.bacTrack, user?.specialty);
  const [records, setRecords] = useState<Progress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setRecords([]);
    setLoading(true);
    const controller = new AbortController();
    const refresh = () => fetch("/api/student/progress", { cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Impossible de charger votre progression.");
        const data = await response.json();
        setRecords(data.progress);
        setError("");
      })
      .catch(error => {
        if (!controller.signal.aborted) setError(error.message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    void refresh();
    window.addEventListener("student-progress-updated", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("student-progress-updated", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [user?.id, user?.studyProfile, user?.studyYear, user?.bacTrack, user?.specialty]);

  const chapters = Object.fromEntries(Object.entries(CHAPTERS).map(([id, list]) => [id,
    list.map(chapter => {
      const saved = records.find(p => p.subjectId === id && p.chapter === chapter.name);
      return { ...chapter, progress: saved?.progress ?? 0, sessions: saved?.sessions ?? 0,
        status: !saved ? "non-evalue" as const : saved.progress >= 70 ? "fort" as const : saved.progress >= 55 ? "moyen" as const : "faible" as const };
    }),
  ]));
  const subjects = SUBJECTS.map(subject => {
    const list = chapters[subject.id] ?? [];
    return { ...subject, chapters: list.length,
      evaluated: list.some(c => c.status !== "non-evalue"),
      progress: list.length ? Math.round(10 * list.reduce((sum, c) => sum + c.progress, 0) / list.length) / 10 : 0 };
  });
  return { subjects, chapters, loading, error };
}
