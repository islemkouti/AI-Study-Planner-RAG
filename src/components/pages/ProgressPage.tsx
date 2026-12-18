"use client";

import {
  Clock,
  TrendingUp,
  Award,
  CheckCircle,
  Flame
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { T } from "@/lib/data";
import { useStudentStatistics } from "@/lib/useStudentDashboard";
import { cx, domainColors } from "@/lib/utils";
import { Card } from "@/components/ui";


// ─── Progress Page ────────────────────────────────────────

export default function ProgressPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const { data, loading, error } = useStudentStatistics();
  const badges = data?.badges ?? [];
  const statistics = data?.statistics.mois;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <header>
        <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Statistiques & Progrès</h1>
        <p className="text-sm" style={{ color: dc.muted }}>Activité des 30 derniers jours</p>
      </header>
      {loading && <p role="status" style={{ color: dc.muted }}>Chargement de vos activités et badges…</p>}
      {error && <p role="alert" className="text-red-500">{error}</p>}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Heures de séances validées", value: statistics ? `${statistics.hours.toLocaleString("fr-FR")} h` : "…", icon: Clock, color: T.indigo },
          { label: "Séances validées", value: statistics ? String(statistics.sessions) : "…", icon: CheckCircle, color: T.teal },
          { label: statistics?.quizCount ? `Score moyen · ${statistics.quizCount} quiz` : "Score moyen des quiz", value: statistics ? statistics.averageQuiz === null ? "Aucun quiz" : `${statistics.averageQuiz} %` : "…", icon: TrendingUp, color: T.green },
          { label: "Badges obtenus (cumul)", value: data ? `${badges.filter(badge => badge.earned).length}/${badges.length}` : "…", icon: Award, color: T.amber },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label} isDark={isDark} className="p-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: k.color + "20" }}>
                <Icon size={18} style={{ color: k.color }} />
              </div>
              <div className="text-2xl font-black" style={{ color: dc.text }}>{k.value}</div>
              <div className="text-xs mt-1" style={{ color: dc.muted }}>{k.label}</div>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Progress over time */}
        <Card isDark={isDark} className="p-6">
          <h2 className="font-bold mb-4" style={{ color: dc.text }}>Points d’activité cumulés</h2>
          {statistics?.timeline.length ? <>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={statistics.timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#F1F5F9"} />
              <XAxis dataKey="date" tickFormatter={(date: string) => date.slice(5).split("-").reverse().join("/")} tick={{ fontSize: 12, fill: dc.muted }} />
              <YAxis tick={{ fontSize: 12, fill: dc.muted }} domain={[0, "auto"]} />
              <Tooltip contentStyle={{ background: isDark ? "#1E293B" : "#fff", border: `1px solid ${dc.border}`, borderRadius: "12px" }} />
              <Line type="monotone" dataKey="points" stroke={T.indigo} strokeWidth={2.5} dot={{ r: 4, fill: T.indigo }} activeDot={{ r: 6 }} name="XP cumulés" />
            </LineChart>
          </ResponsiveContainer>
          </> : <p className="py-12 text-sm" style={{ color: dc.muted }}>Aucune activité enregistrée sur cette période.</p>}
        </Card>

        {/* Hours by subject */}
        <Card isDark={isDark} className="p-6">
          <h2 className="font-bold mb-4" style={{ color: dc.text }}>Heures par matière</h2>
          {statistics?.hoursBySubject.length ? <>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={statistics.hoursBySubject} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#F1F5F9"} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12, fill: dc.muted }} />
              <YAxis dataKey="subject" type="category" tick={{ fontSize: 10, fill: dc.muted }} width={115} />
              <Tooltip contentStyle={{ background: isDark ? "#1E293B" : "#fff", border: `1px solid ${dc.border}`, borderRadius: "12px" }} />
              <Bar dataKey="hours" radius={[0, 8, 8, 0]} name="Heures validées">
                {statistics.hoursBySubject.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          </> : <p className="py-12 text-sm" style={{ color: dc.muted }}>Aucune séance validée sur cette période.</p>}
        </Card>

        {/* Quiz score history */}
        <Card isDark={isDark} className="p-6">
          <h2 className="font-bold mb-4" style={{ color: dc.text }}>Historique des scores quiz</h2>
          {statistics?.quizHistory.length ? <>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={statistics.quizHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#F1F5F9"} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: dc.muted }} />
              <YAxis tick={{ fontSize: 12, fill: dc.muted }} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: isDark ? "#1E293B" : "#fff", border: `1px solid ${dc.border}`, borderRadius: "12px" }} />
              <Line type="monotone" dataKey="score" stroke={T.teal} strokeWidth={2.5} dot={{ r: 4, fill: T.teal }} activeDot={{ r: 6 }} name="Score %" />
            </LineChart>
          </ResponsiveContainer>
          <p className="mt-2 text-xs" style={{ color: dc.muted }}>Jusqu’aux 20 derniers quiz des 30 derniers jours.</p>
          </> : <p className="py-12 text-sm" style={{ color: dc.muted }}>Aucun quiz terminé sur cette période.</p>}
        </Card>

        {/* Badges */}
        <Card isDark={isDark} className="p-6">
          <h2 className="font-bold mb-4" style={{ color: dc.text }}>Badges & Accomplissements</h2>
          <p className="mb-4 text-xs" style={{ color: dc.muted }}>Les badges sont attribués automatiquement à partir de tout votre historique d’activité.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {badges.map(b => (
              <div key={b.id} title={b.description} className={cx("rounded-xl p-3 text-center transition-all", b.earned ? (isDark ? "bg-amber-950/30 border border-amber-700/50" : "bg-amber-50 border border-amber-200") : (isDark ? "bg-slate-700/50 border border-slate-700" : "bg-slate-100 border border-slate-200"))}>
                <div className="text-2xl mb-1">{b.icon}</div>
                <p className="text-xs font-semibold leading-tight" style={{ color: b.earned ? (isDark ? "#FCD34D" : T.amber) : dc.muted }}>{b.label}</p>
                <p className="mt-2 text-[11px]" style={{ color: dc.muted }}>{b.earned ? `Acquis le ${new Date(b.earnedAt!).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}` : `${b.progress}/${b.target} ${b.unit}`}</p>
                <p className="mt-2 text-[10px] leading-relaxed" style={{ color: dc.muted }}>{b.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Flame size={16} className="text-amber-500" />
            <span className="text-sm font-semibold" style={{ color: dc.text }}>Série actuelle : <b className="text-amber-500">{data ? `${data.currentStreak} jour(s)` : "…"}</b> · Record : {data?.bestStreak ?? "…"} jour(s)</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
