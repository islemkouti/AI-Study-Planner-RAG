"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useStudentProgress } from "@/lib/useStudentProgress";
import { useSession } from "@/lib/useSession";
import { studyLevelLabel } from "@/lib/studyProfiles";
import { bacSubjects } from "@/lib/bacCurriculum";
import { cx, statusColor, domainColors } from "@/lib/utils";
import { ProgressBar, StatusBadge, Card } from "@/components/ui";


// ─── Subjects Page ────────────────────────────────────────

export default function SubjectsPage({ isDark, activeSubjectId, setActiveSubjectId }: {
  isDark: boolean; activeSubjectId: string; setActiveSubjectId: (id: string) => void;
}) {
  const dc = domainColors(isDark);
  const { user } = useSession();
  const { subjects: SUBJECTS, chapters: CHAPTERS, loading, error } = useStudentProgress();
  const [tab, setTab] = useState<"liste" | "detail">("liste");
  const subjectIds = SUBJECTS.map(subject => subject.id).join(",");
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("subject");
    if (requested && subjectIds.split(",").includes(requested)) { setActiveSubjectId(requested); setTab("detail"); }
  }, [subjectIds, setActiveSubjectId]);
  const subject = SUBJECTS.find(s => s.id === activeSubjectId) ?? SUBJECTS[0];
  const chapters = CHAPTERS[subject?.id] || [];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Matières & Chapitres</h1>
        <p className="text-sm" style={{ color: dc.muted }}>{user ? studyLevelLabel(user) : "Chargement du parcours…"} · Suivez votre progression par matière et chapitre.</p>
      </div>

      {loading && <p role="status" style={{ color: dc.muted }}>Chargement de votre progression...</p>}
      {error && <p role="alert" className="text-red-500">{error}</p>}

      {/* View toggle */}
      <div className={cx("flex rounded-xl border overflow-hidden w-fit text-sm font-semibold", isDark ? "border-slate-700" : "border-slate-200")}>
        {(["liste", "detail"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={cx("px-5 py-2 capitalize transition-colors", tab === t ? "bg-indigo-600 text-white" : isDark ? "text-slate-300 hover:bg-slate-700" : "text-slate-600 hover:bg-slate-50")}>
            {t === "liste" ? "Liste des matières" : "Chapitres"}
          </button>
        ))}
      </div>

      {tab === "liste" ? (
        <div className="grid md:grid-cols-2 gap-4">
          {SUBJECTS.map(s => {
            const Icon = s.icon;
            const chaps = CHAPTERS[s.id] || [];
            const weak = chaps.filter(c => c.status === "faible").length;
            return (
              <Card key={s.id} isDark={isDark} className={cx("p-5 cursor-pointer hover:-translate-y-0.5 transition-all duration-200", activeSubjectId === s.id && "ring-2 ring-indigo-500")}
                onClick={() => { setActiveSubjectId(s.id); setTab("detail"); }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: s.bg }}>
                    <Icon size={24} style={{ color: s.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold" style={{ color: dc.text }}>{s.name}</div>
                    {user?.studyProfile === "bac" && <div className="text-xs" style={{ color: dc.muted }}>{bacSubjects(user.bacTrack).find(subject => subject.id === s.id)?.group}</div>}
                    <div className="text-xs mt-0.5" style={{ color: dc.muted }}>{s.chapters} chapitres · {s.nextSession}</div>
                  </div>
                  <div className="text-2xl font-black" style={{ color: s.color }}>{s.progress}%</div>
                </div>
                <ProgressBar value={s.progress} color={s.color} size="md" />
                <div className="flex items-center justify-between mt-3 text-xs" style={{ color: dc.muted }}>
                  <span>{chaps.filter(c => c.status === "fort").length} chapitres maîtrisés</span>
                  {weak > 0 && <span className="text-red-500 font-semibold">{weak} faible{weak > 1 ? "s" : ""}</span>}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Subject selector */}
          <div className="flex gap-2 flex-wrap">
            {SUBJECTS.map(s => {
              const Icon = s.icon;
              return (
                <button key={s.id} onClick={() => setActiveSubjectId(s.id)}
                  className={cx("flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all", activeSubjectId === s.id ? "text-white border-transparent" : isDark ? "border-slate-700 text-slate-300 hover:border-slate-500" : "border-slate-200 text-slate-600 hover:border-indigo-300")}
                  style={activeSubjectId === s.id ? { background: s.color } : undefined}>
                  <Icon size={15} />
                  {s.name}
                </button>
              );
            })}
          </div>

          {/* Chapter list */}
          {subject && (
            <Card isDark={isDark} className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: subject.bg }}>
                  <subject.icon size={20} style={{ color: subject.color }} />
                </div>
                <div>
                  <h2 className="font-bold text-lg" style={{ color: dc.text }}>{subject.name}</h2>
                  <p className="text-sm" style={{ color: dc.muted }}>Progression globale : <b style={{ color: subject.color }}>{subject.progress}%</b></p>
                </div>
              </div>
              <div className="space-y-4">
                {chapters.map((c, i) => (
                  <div key={i} className={cx("flex items-center gap-4 p-4 rounded-xl", isDark ? "bg-slate-700/50" : "bg-slate-50")}>
                    <div className="w-8 h-8 rounded-lg text-sm font-bold flex items-center justify-center flex-shrink-0"
                      style={{ background: subject.color + "20", color: subject.color }}>{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-semibold" style={{ color: dc.text }}>{c.name}</span>
                        <div className="flex items-center gap-2 ml-2">
                          <StatusBadge status={c.status} />
                          <span className="text-sm font-bold" style={{ color: subject.color }}>{c.progress}%</span>
                        </div>
                      </div>
                      <ProgressBar value={c.progress} color={statusColor(c.status).hex} size="sm" />
                      <div className="text-xs mt-1.5" style={{ color: dc.muted }}>{c.sessions} séance{c.sessions > 1 ? "s" : ""} effectuée{c.sessions > 1 ? "s" : ""}</div>
                      <Link href={`/quiz?subject=${encodeURIComponent(subject.id)}&chapter=${encodeURIComponent(c.name)}`} className="mt-2 inline-block text-xs font-semibold text-indigo-500">Faire le quiz de ce chapitre</Link>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
