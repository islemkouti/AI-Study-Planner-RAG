"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Brain,
  Clock,
  RefreshCcw,
  Play,
  Edit3
} from "lucide-react";
import {
  Legend
} from "recharts";
import { type Page } from "@/lib/types";
import { saveProgress } from "@/lib/saveProgress";
import { useSession } from "@/lib/useSession";
import { T } from "@/lib/data";
import { readStudyPlan, saveStudyPlan, type StudyPlanEvent } from "@/lib/studyPlan";
import { cx, domainColors } from "@/lib/utils";
import { Btn, Badge, Card } from "@/components/ui";


// ─── Calendar Page ────────────────────────────────────────

export default function CalendarPage({ isDark, onNavigate }: { isDark: boolean; onNavigate: (p: Page) => void }) {
  const dc = domainColors(isDark);
  const { user } = useSession();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [events, setEvents] = useState<StudyPlanEvent[]>([]);
  const [week, setWeek] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<StudyPlanEvent | null>(null);
  const [showToast, setShowToast] = useState(false);
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  weekStart.setDate(weekStart.getDate() + week * 7);
  const weekDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    return date;
  });
  const days = weekDates.map(date => new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "2-digit", month: "2-digit" }).format(date));
  const weekLabel = `${weekDates[0].toLocaleDateString("fr-FR", { day: "numeric", month: "long" })} au ${weekDates[6].toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`;
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

  useEffect(() => {
    let disposed = false;
    setEvents([]);
    if (!user?.id) return;
    const refresh = () => {
      void fetch(`/api/plan?week=${week}`, { cache: "no-store" }).then(async response => {
        if (!response.ok) throw new Error("Impossible de charger votre planning.");
        const data = await response.json();
        if (!disposed && Array.isArray(data.events)) setEvents(data.events);
      }).catch(error => { if (!disposed) setSaveError(error.message); });
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("study-plan-updated", refresh);
    return () => {
      disposed = true;
      window.removeEventListener("storage", refresh);
      window.removeEventListener("study-plan-updated", refresh);
    };
  }, [user?.id, user?.studyYear, user?.bacTrack, user?.specialty, week]);

  async function completeSession() {
    if (!selectedEvent || saving) return;
    setSaving(true); setSaveError("");
    try {
      await saveProgress({ type: "session", sessionId: selectedEvent.id });
      saveStudyPlan(events.filter(e => e.id !== selectedEvent.id));
      setSelectedEvent(null);
    } catch (error) { setSaveError(error instanceof Error ? error.message : "Erreur de sauvegarde."); }
    finally { setSaving(false); }
  }

  function triggerToast() {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  }

  function getEventStyle(event: StudyPlanEvent) {
    const top = (event.start - 8) * 60;
    const height = event.duration * 60;
    return { top: `${top}px`, height: `${height}px`, left: "4px", right: "4px" };
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl bg-indigo-700 text-white shadow-xl text-sm font-semibold animate-bounce">
          <Brain size={18} />
          L'IA a replanifié 2 séances après votre quiz de ce matin.
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Planning de révision</h1>
          <p aria-live="polite" className="text-sm" style={{ color: dc.muted }}>Semaine du {weekLabel}</p>
        </div>
        <div className="flex items-center gap-3">
          <div role="group" aria-label="Navigation entre les semaines" className="flex items-center gap-1.5">
            <Btn variant="secondary" size="sm" className="size-11" disabled={week <= -104} onClick={() => { setSelectedEvent(null); setWeek(week - 1); }}>
              <ChevronLeft size={20} aria-hidden="true" />
              <span className="sr-only">Semaine précédente</span>
            </Btn>
            <Btn variant="secondary" size="sm" className="size-11" disabled={week >= 104} onClick={() => { setSelectedEvent(null); setWeek(week + 1); }}>
              <ChevronRight size={20} aria-hidden="true" />
              <span className="sr-only">Semaine suivante</span>
            </Btn>
          </div>
          <Btn variant="secondary" size="sm" onClick={() => onNavigate("availability")}>
            <Calendar size={15} /> Définir mon temps libre
          </Btn>
          <Btn variant="primary" size="sm" onClick={triggerToast}>
            <RefreshCcw size={15} /> Replanifier l'IA
          </Btn>
        </div>
      </div>

      {/* Week grid */}
      <>
        <Card isDark={isDark} className="overflow-hidden">
          <div className="overflow-x-auto">
            <div style={{ minWidth: "700px" }}>
              {/* Day headers */}
              <div className={cx("grid border-b", isDark ? "border-slate-700" : "border-slate-100")}
                style={{ gridTemplateColumns: "52px repeat(7, 1fr)" }}>
                <div className={cx("py-3 border-r", isDark ? "border-slate-700" : "border-slate-100")} />
                {days.map((d, i) => (
                  <div key={d} className={cx("py-3 px-2 text-center border-r last:border-r-0", isDark ? "border-slate-700" : "border-slate-100", i === 0 && "bg-indigo-50")}>
                    <div className="text-xs font-semibold" style={{ color: dc.muted }}>{d.split(" ")[0]}</div>
                    <div className="text-sm font-bold" style={{ color: i === 0 ? T.indigo : dc.text }}>{d.split(" ")[1]}</div>
                  </div>
                ))}
              </div>

              {/* Time grid */}
              <div className="relative" style={{ height: `${hours.length * 60}px` }}>
                {/* Hour lines */}
                {hours.map((h, i) => (
                  <div key={h} className={cx("absolute inset-x-0 flex items-start border-t", isDark ? "border-slate-700/50" : "border-slate-100")}
                    style={{ top: `${i * 60}px`, height: "60px" }}>
                    <div className="w-[52px] flex-shrink-0 pr-2 pt-1 text-xs text-right" style={{ color: dc.muted }}>{h}h</div>
                  </div>
                ))}

                {/* Column dividers */}
                <div className="absolute inset-0 grid" style={{ gridTemplateColumns: "52px repeat(7, 1fr)" }}>
                  <div />
                  {days.map((d, i) => (
                    <div key={d} className={cx("relative border-l", isDark ? "border-slate-700/50" : "border-slate-100", i === 0 && (isDark ? "bg-indigo-950/20" : "bg-indigo-50/30"))}>
                      {/* Events for this column */}
                      {events.filter(e => e.day === i + 1).map(event => (
                        <button
                          key={event.id}
                          onClick={() => setSelectedEvent(selectedEvent?.id === event.id ? null : event)}
                          className="absolute rounded-lg p-2 text-left text-white overflow-hidden transition-all hover:brightness-110 cursor-pointer"
                          style={{ ...getEventStyle(event), background: event.color, opacity: event.type === "examen" ? 1 : 0.9 }}
                        >
                          <div className="text-xs font-bold leading-tight truncate">{event.subject}</div>
                          <div className="text-xs opacity-80 truncate">{event.chapter}</div>
                          <div className="text-xs opacity-70">{event.start}h · {event.type}</div>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </>

      {saveError && <p role="alert" className="text-red-500">{saveError}</p>}
      {/* Event detail panel */}
      {selectedEvent && (
        <Card isDark={isDark} className="p-5 flex items-start gap-4">
          <div className="w-3 self-stretch rounded-full flex-shrink-0" style={{ background: selectedEvent.color }} />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-bold" style={{ color: dc.text }}>{selectedEvent.subject} — {selectedEvent.chapter}</span>
              <Badge color={selectedEvent.type === "cours" ? "indigo" : selectedEvent.type === "quiz" ? "amber" : selectedEvent.type === "examen" ? "red" : "teal"}>
                {selectedEvent.type}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm" style={{ color: dc.muted }}>
              <span><Clock size={14} className="inline mr-1" />{selectedEvent.start}h — {selectedEvent.start + selectedEvent.duration}h</span>
              <span>{selectedEvent.duration}h de session</span>
              {selectedEvent.priority && <span>Priorité {selectedEvent.priority}</span>}
              {selectedEvent.description && <p>{selectedEvent.description}</p>}
              {selectedEvent.sourceLinks?.map((link, index) =>
                <a key={link} href={link} target="_blank" rel="noreferrer" className="underline">Source {index + 1}</a>)}
            </div>
          </div>
          <div className="flex gap-2">
            <Btn variant="secondary" size="sm"><Edit3 size={14} /> Déplacer</Btn>
            <Btn variant="primary" size="sm" disabled={saving} onClick={completeSession}><Play size={14} /> {saving ? "Enregistrement..." : "Marquer comme terminée"}</Btn>
          </div>
        </Card>
      )}

      {events.length === 0 && <Card isDark={isDark} className="p-5 text-center text-sm">Aucune séance planifiée. Configurez vos disponibilités pour générer votre planning.</Card>}

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs" style={{ color: dc.muted }}>
        {[
          { label: "Cours", color: T.indigo }, { label: "Quiz", color: T.amber },
          { label: "TD/TP", color: T.teal }, { label: "Révision", color: T.purple }, { label: "Examen", color: T.red },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded" style={{ background: l.color }} />
            {l.label}
          </div>
        ))}
      </div>
    </div>
  );
}
