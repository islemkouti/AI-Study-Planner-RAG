"use client";

import {
  AlertCircle,
  CheckCircle
} from "lucide-react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer
} from "recharts";
import { type Page } from "@/lib/types";
import { useStudentProgress } from "@/lib/useStudentProgress";
import { T } from "@/lib/data";
import { cx, statusColor, domainColors } from "@/lib/utils";
import { Btn, ProgressBar, StatusBadge, Card } from "@/components/ui";


// ─── Diagnostic Page ──────────────────────────────────────

export default function DiagnosticPage({ isDark, onNavigate }: { isDark: boolean; onNavigate: (p: Page) => void }) {
  const dc = domainColors(isDark);
  const { subjects, chapters } = useStudentProgress();
  const RADAR_DATA = subjects.flatMap(subject => (chapters[subject.id] ?? []).map(c => ({ chapter: c.name, score: c.progress, evaluated: c.status !== "non-evalue" })));
  const sorted = RADAR_DATA.filter(c => c.evaluated).sort((a, b) => a.score - b.score);
  const weak = sorted.filter(c => c.score < 55).slice(0, 3);
  const strong = sorted.filter(c => c.score >= 70).slice(-3).reverse();

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Diagnostic de vos matières</h1>
          <p className="text-sm" style={{ color: dc.muted }}>Analyse de votre maîtrise chapitre par chapitre.</p>
        </div>
      </div>

      <>
          <div className="grid lg:grid-cols-2 gap-5">
            {/* Radar chart */}
            <Card isDark={isDark} className="p-6">
              <h2 className="font-bold mb-4" style={{ color: dc.text }}>Carte de compétences</h2>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={RADAR_DATA}>
                  <PolarGrid stroke={isDark ? "#334155" : "#E2E8F0"} />
                  <PolarAngleAxis dataKey="chapter" tick={{ fill: dc.muted, fontSize: 12, fontWeight: 600 }} />
                  <Radar name="Maîtrise" dataKey="score" stroke={T.indigo} fill={T.indigo} fillOpacity={0.2} strokeWidth={2} dot={{ r: 4, fill: T.indigo }} />
                </RadarChart>
              </ResponsiveContainer>
            </Card>

            {/* Score list */}
            <Card isDark={isDark} className="p-6">
              <h2 className="font-bold mb-4" style={{ color: dc.text }}>Score par chapitre</h2>
              <div className="space-y-3">
                {RADAR_DATA.map(r => {
                  const status = !r.evaluated ? "non-evalue" : r.score >= 70 ? "fort" : r.score >= 55 ? "moyen" : "faible";
                  return (
                    <div key={r.chapter}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium" style={{ color: dc.text }}>{r.chapter}</span>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={status} />
                          <span className="text-sm font-bold w-9 text-right" style={{ color: statusColor(status).hex }}>{r.score}%</span>
                        </div>
                      </div>
                      <ProgressBar value={r.score} color={statusColor(status).hex} size="md" />
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Strengths / weaknesses */}
          <div className="grid md:grid-cols-2 gap-5">
            <Card isDark={isDark} className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center"><AlertCircle size={16} className="text-red-500" /></div>
                <h2 className="font-bold" style={{ color: dc.text }}>Points faibles</h2>
              </div>
              <div className="space-y-3">
                {weak.map(w => (
                  <div key={w.chapter} className={cx("flex items-center gap-3 p-3 rounded-xl", isDark ? "bg-red-950/20 border border-red-800/30" : "bg-red-50 border border-red-100")}>
                    <div className="text-2xl font-black text-red-500">{w.score}%</div>
                    <div>
                      <div className="font-semibold text-sm" style={{ color: dc.text }}>{w.chapter}</div>
                      <div className="text-xs text-red-500">Prioritaire à réviser</div>
                    </div>
                    <Btn variant="danger" size="sm" className="ml-auto text-xs px-2 py-1" onClick={() => onNavigate("calendar")}>
                      + Planning
                    </Btn>
                  </div>
                ))}
              </div>
            </Card>
            <Card isDark={isDark} className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center"><CheckCircle size={16} className="text-green-500" /></div>
                <h2 className="font-bold" style={{ color: dc.text }}>Points forts</h2>
              </div>
              <div className="space-y-3">
                {strong.map(s => (
                  <div key={s.chapter} className={cx("flex items-center gap-3 p-3 rounded-xl", isDark ? "bg-green-950/20 border border-green-800/30" : "bg-green-50 border border-green-100")}>
                    <div className="text-2xl font-black text-green-600">{s.score}%</div>
                    <div>
                      <div className="font-semibold text-sm" style={{ color: dc.text }}>{s.chapter}</div>
                      <div className="text-xs text-green-600">Bien maîtrisé ✓</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

      </>
    </div>
  );
}
