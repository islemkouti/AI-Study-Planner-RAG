"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Brain,
  Plus,
  ArrowRight,
  Sparkles,
  RefreshCcw
} from "lucide-react";
import { type Page } from "@/lib/types";
import { T } from "@/lib/data";
import { useSession } from "@/lib/useSession";
import { subjectsForProfile } from "@/lib/studyProfiles";
import { cx } from "@/lib/utils";
import { Btn, Badge } from "@/components/ui";
import { saveStudyPlan, type StudyPlanEvent } from "@/lib/studyPlan";


// ─── Availability Page ────────────────────────────────────

export default function AvailabilityPage({ onGenerate }: { onGenerate: () => void }) {
  const { user } = useSession();
  const subjects = subjectsForProfile(user?.studyProfile ?? null, user?.studyYear, user?.bacTrack, user?.specialty);
  const days = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const [slots, setSlots] = useState<Set<string>>(new Set(["Lun-9", "Lun-10", "Lun-14", "Lun-15", "Mar-9", "Mar-10", "Mar-11", "Mer-14", "Mer-15", "Mer-16", "Jeu-9", "Jeu-10", "Ven-14", "Ven-15", "Ven-16"]));
  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<"add" | "remove">("add");
  const [exams, setExams] = useState<{ id: number; subject: string; date: string; time: string; coeff: number; difficulty: string }[]>([]);
  const [showAddExam, setShowAddExam] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");
  const [newExam, setNewExam] = useState({ subject: "", date: "", time: "09:00", coeff: "2", difficulty: "moyen" });
  const [examSaving, setExamSaving] = useState(false);
  const examSubject = subjects.find(subject => subject.name === newExam.subject)?.name ?? "";
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setExams([]);
    void fetch("/api/student/exams", { cache: "no-store" }).then(async response => {
      if (!response.ok) throw new Error("Impossible de charger vos examens.");
      const data = await response.json();
      if (!cancelled) setExams(data.exams);
    }).catch(error => { if (!cancelled) setGenerateError(error.message); });
    return () => { cancelled = true; };
  }, [user?.id, user?.studyProfile, user?.studyYear, user?.bacTrack, user?.specialty]);

  function toggleSlot(key: string, mode?: "add" | "remove") {
    const m = mode || dragMode;
    const next = new Set(slots);
    if (m === "add") next.add(key); else next.delete(key);
    setSlots(next);
  }

  function handleMouseDown(key: string) {
    const mode = slots.has(key) ? "remove" : "add";
    setDragMode(mode);
    setIsDragging(true);
    toggleSlot(key, mode);
  }

  function handleMouseEnter(key: string) {
    if (isDragging) toggleSlot(key, dragMode);
  }

  useEffect(() => {
    const up = () => setIsDragging(false);
    window.addEventListener("mouseup", up);
    return () => window.removeEventListener("mouseup", up);
  }, []);

  async function addExam() {
    if (!examSubject || !newExam.date || examSaving) return;
    setExamSaving(true); setGenerateError("");
    try {
      const response = await fetch("/api/student/exams", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newExam, date: new Date(`${newExam.date}T${newExam.time}`).toISOString(), coeff: Number(newExam.coeff) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setExams(current => [...current, data.exam]);
      setNewExam({ subject: "", date: "", time: "09:00", coeff: "2", difficulty: "moyen" });
      setShowAddExam(false);
      window.dispatchEvent(new Event("student-progress-updated"));
    } catch (error) { setGenerateError(error instanceof Error ? error.message : "Enregistrement impossible."); }
    finally { setExamSaving(false); }
  }
  async function deleteExam(id: number) {
    try {
      const response = await fetch("/api/student/exams", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      if (!response.ok) throw new Error("Suppression impossible.");
      setExams(current => current.filter(exam => exam.id !== id));
      window.dispatchEvent(new Event("student-progress-updated"));
    } catch (error) { setGenerateError(error instanceof Error ? error.message : "Suppression impossible."); }
  }

  function getDaysUntil(date: string) {
    const d = new Date(date);
    const now = new Date();
    return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }

  async function handleGenerate() {
    setGenerating(true);
    setGenerateError("");
    try {
      const response = await fetch("/api/plan", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slots: [...slots], exams }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de générer le planning.");
      if (!Array.isArray(data.events)) throw new Error("Le planning reçu est invalide.");
      saveStudyPlan(data.events as StudyPlanEvent[]);
      onGenerate();
    } catch (cause) {
      setGenerateError(cause instanceof Error ? cause.message : "Impossible de contacter le service de planning.");
    } finally { setGenerating(false); }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center"><Brain size={16} className="text-white" /></div>
            <span className="font-bold">AI Study Planner</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Configurez vos disponibilités</h1>
          <p className="text-slate-500 text-sm mt-1">Indiquez vos créneaux libres et vos examens. L'IA générera un planning optimal.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Availability grid */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="font-bold text-slate-900 mb-1">Disponibilités hebdomadaires</h2>
            <p className="text-xs text-slate-500 mb-4">Cliquez ou faites glisser pour sélectionner vos créneaux libres.</p>
            <div className="overflow-x-auto select-none" onMouseLeave={() => setIsDragging(false)}>
              <div className="min-w-[480px]">
                <div className="grid gap-0.5" style={{ gridTemplateColumns: `40px repeat(${days.length}, 1fr)` }}>
                  <div />
                  {days.map(d => (
                    <div key={d} className="text-center text-xs font-semibold text-slate-500 py-1">{d}</div>
                  ))}
                  {hours.map(h => (
                    <React.Fragment key={h}>
                      <div className="text-right text-xs text-slate-400 pr-2 pt-1">{h}h</div>
                      {days.map(d => {
                        const key = `${d}-${h}`;
                        const active = slots.has(key);
                        return (
                          <div
                            key={key}
                            onMouseDown={() => handleMouseDown(key)}
                            onMouseEnter={() => handleMouseEnter(key)}
                            className={cx(
                              "h-8 rounded cursor-pointer transition-colors duration-100",
                              active ? "bg-indigo-500 hover:bg-indigo-600" : "bg-slate-100 hover:bg-indigo-100"
                            )}
                          />
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-indigo-500" /> Libre</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-slate-100 border border-slate-300" /> Occupé</div>
              <span className="ml-auto font-medium text-indigo-600">{slots.size} créneaux sélectionnés</span>
            </div>
          </div>

          {/* Exam timetable */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-slate-900">Calendrier des examens</h2>
                <p className="text-xs text-slate-500">Ajoutez vos dates d'examen pour optimiser le planning.</p>
              </div>
              <Btn variant="secondary" size="sm" onClick={() => setShowAddExam(true)}>
                <Plus size={15} /> Ajouter
              </Btn>
            </div>

            <div className="space-y-3">
              {exams.map(exam => {
                const days = getDaysUntil(exam.date);
                const urgentColor = days < 7 ? T.red : days < 14 ? T.orange : T.green;
                return (
                  <div key={exam.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50">
                    <div className="text-center flex-shrink-0">
                      <div className="text-2xl font-black" style={{ color: urgentColor }}>J-{days}</div>
                      <div className="text-xs text-slate-400">{new Date(exam.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-900 truncate">{exam.subject}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge color="gray">Coeff. {exam.coeff}</Badge>
                        <Badge color={exam.difficulty === "difficile" ? "red" : exam.difficulty === "moyen" ? "orange" : "green"}>
                          {exam.difficulty}
                        </Badge>
                      </div>
                    </div>
                    <button onClick={() => deleteExam(exam.id)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-red-500 transition-colors">
                      <X size={15} />
                    </button>
                  </div>
                );
              })}
            </div>

            {showAddExam && (
              <div className="mt-4 p-4 rounded-xl border-2 border-indigo-200 bg-indigo-50 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 mb-1 block">Matière</label>
                    <select aria-label="Matière de l’examen" value={examSubject} onChange={e => setNewExam({ ...newExam, subject: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="">Choisissez une matière</option>
                      {subjects.map(subject => <option key={subject.id} value={subject.name}>{subject.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 mb-1 block">Date</label>
                    <input type="date" value={newExam.date} onChange={e => setNewExam({ ...newExam, date: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 mb-1 block">Coefficient</label>
                    <input type="number" value={newExam.coeff} onChange={e => setNewExam({ ...newExam, coeff: e.target.value })}
                      min="1" max="6" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 mb-1 block">Difficulté</label>
                    <select value={newExam.difficulty} onChange={e => setNewExam({ ...newExam, difficulty: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="facile">Facile</option>
                      <option value="moyen">Moyen</option>
                      <option value="difficile">Difficile</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Btn variant="ghost" size="sm" onClick={() => setShowAddExam(false)}>Annuler</Btn>
                  <Btn variant="primary" size="sm" disabled={examSaving || !examSubject || !newExam.date} onClick={addExam}>{examSaving ? "Enregistrement…" : "Ajouter"}</Btn>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Generate button */}
        <div className="mt-8 text-center">
          <button
            onClick={handleGenerate}
            disabled={generating || slots.size === 0}
            className={cx(
              "relative inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl font-bold text-lg text-white transition-all duration-300 cursor-pointer disabled:opacity-50",
              !generating && "hover:shadow-2xl hover:shadow-indigo-200 hover:-translate-y-1 active:translate-y-0"
            )}
            style={{ background: generating ? "#6366F1" : `linear-gradient(135deg, ${T.indigo}, ${T.teal})` }}
          >
            {generating ? (
              <>
                <RefreshCcw size={22} className="animate-spin" />
                L'IA génère votre planning...
              </>
            ) : (
              <>
                <Sparkles size={22} />
                Générer mon planning avec l'IA
                <ArrowRight size={22} />
              </>
            )}
          </button>
          {generateError && <p role="alert" className="text-sm text-red-600 mt-3">{generateError}</p>}
          {generating && (
            <p className="text-sm text-slate-500 mt-3 animate-pulse">
              Analyse de vos disponibilités et optimisation du planning en cours...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
