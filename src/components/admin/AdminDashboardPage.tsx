"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Brain,
  ClipboardCheck,
  FileText,
  HelpCircle,
  Mail,
  RefreshCw,
  Users
} from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { T } from "@/lib/data";
import { cx, domainColors } from "@/lib/utils";
import { Badge, Btn, ProgressBar, Card } from "@/components/ui";
import type { AdminDashboardData } from "@/lib/adminDashboard";


// ─── Admin Dashboard ──────────────────────────────────────

export default function AdminDashboardPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/dashboard", { cache: "no-store", signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Chargement impossible.");
      if (!signal?.aborted) setData(result);
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "Chargement impossible.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  if (!data) return (
    <div className="max-w-6xl mx-auto space-y-4" style={{ color: dc.text }}>
      <h1 className="text-2xl font-bold">Tableau de bord</h1>
      {loading ? <p role="status">Chargement du tableau de bord…</p> : <>
        <p role="alert">{error}</p>
        <button className="rounded-xl px-4 py-2 bg-indigo-600 text-white" onClick={() => void load()}>Réessayer</button>
      </>}
    </div>
  );
  const totals = data.totals;
  const recentUsers = data.recentUsers;
  const indicators = data.indicators;
  const learning = data.learning;
  const number = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
  const percent = (value: number) => `${number.format(value)} %`;
  const activeRate = totals.students ? learning.activeStudents * 100 / totals.students : null;
  const kpis = [
    { label: "Étudiants inscrits", value: totals.students, detail: `${number.format(totals.newStudents)} inscription(s) depuis le début du mois`, icon: Users, tone: cx("bg-indigo-500/10", isDark ? "text-indigo-300" : "text-indigo-700") },
    { label: "Quiz terminés", value: learning.completedQuizzes, detail: learning.averageScore === null ? "Sur les 30 derniers jours" : `Sur 30 j · Score moyen de ${percent(learning.averageScore)}`, icon: ClipboardCheck, tone: cx("bg-teal-500/10", isDark ? "text-teal-300" : "text-teal-700") },
    { label: "Messages non lus", value: indicators.staleMessages, detail: "Reçus sur votre compte il y a plus de 48 h", icon: Mail, tone: cx("bg-amber-500/10", isDark ? "text-amber-300" : "text-amber-700"), href: "/admin/messages" },
  ];
  const catalogue = [
    { label: "Matières actives", value: totals.subjects, href: "/admin/subjects", icon: BookOpen },
    { label: "Ressources publiées", value: totals.resources, href: "/admin/resources", icon: FileText },
    { label: "Quiz actifs", value: totals.quizzes, href: "/admin/quiz", icon: HelpCircle },
  ];
  const border = isDark ? "border-slate-700" : "border-slate-200";
  const updatedAt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(data.updatedAt));

  return (
    <div className="mx-auto max-w-7xl space-y-6" style={{ color: dc.text }}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tableau de bord</h1>
          <p className="mt-1 text-sm" style={{ color: dc.muted }}>Activité étudiante et suivi de la plateforme</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <time dateTime={data.updatedAt} className="text-xs" style={{ color: dc.muted }}>Actualisé le {updatedAt}</time>
          <Btn variant="secondary" size="sm" disabled={loading} onClick={() => void load()}>
            <RefreshCw size={14} className={loading ? "animate-spin" : undefined} /> {loading ? "Actualisation…" : "Actualiser"}
          </Btn>
        </div>
      </header>
      {error && <p role="alert" className="text-red-500">{error} Les dernières données chargées restent affichées.</p>}
      <section aria-label="Indicateurs clés" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div className="rounded-2xl border border-indigo-800 bg-linear-to-br from-indigo-950 to-indigo-800 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Étudiants actifs</h2>
            <Activity aria-hidden="true" size={19} className="text-indigo-200" />
          </div>
          <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">{number.format(learning.activeStudents)}</p>
          <p className="mt-2 text-xs text-indigo-100">{activeRate === null ? "7 derniers jours" : `${percent(activeRate)} des inscrits sur les 7 derniers jours`}</p>
        </div>
        {kpis.map(({ label, value, detail, icon: Icon, tone, href }) => (
          <Card key={label} isDark={isDark} className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">
                {href ? <Link href={href} className="inline-flex items-center gap-1 hover:underline">{label}<ArrowUpRight size={13} aria-hidden="true" /></Link> : label}
              </h2>
              <div className={cx("grid size-8 shrink-0 place-items-center rounded-lg", tone)}><Icon aria-hidden="true" size={16} /></div>
            </div>
            <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">{number.format(value)}</p>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: dc.muted }}>{detail}</p>
          </Card>
        ))}
      </section>

      <Card isDark={isDark} className="p-6">
        <h2 className="font-bold">Séances et badges des étudiants</h2>
        <dl className="my-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Séances validées sur 30 jours", value: number.format(learning.validatedSessions) },
            { label: "Heures de séances validées sur 30 jours", value: `${number.format(Math.round(learning.studyMinutes / 6) / 10)} h` },
            { label: "Étudiants avec au moins un badge", value: number.format(learning.badgeRecipients) },
            { label: "Badges obtenus au total", value: number.format(learning.badges.reduce((sum, badge) => sum + badge.count, 0)) },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-xl border p-3" style={{ borderColor: dc.border }}>
              <dt className="text-xs" style={{ color: dc.muted }}>{label}</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mb-2 text-sm font-semibold">Étudiants ayant obtenu chaque badge</h3>
        <ul className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
          {learning.badges.map(badge => (
            <li key={badge.id} className="flex justify-between gap-3 border-b py-2 text-sm" style={{ borderColor: dc.border }}>
              <span><span aria-hidden="true">{badge.icon}</span> {badge.label}</span>
              <strong className="tabular-nums">{number.format(badge.count)}</strong>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Inscriptions bar chart */}
        <Card isDark={isDark} className="p-6">
          <h2 className="font-bold" style={{ color: dc.text }}>Inscriptions par mois</h2>
          <p className="mb-4 mt-1 text-xs" style={{ color: dc.muted }}>Les sept derniers mois, mois en cours inclus</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.months}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#F1F5F9"} />
              <XAxis dataKey="mois" tick={{ fontSize: 12, fill: dc.muted }} />
              <YAxis allowDecimals={false} width={33} tick={{ fontSize: 12, fill: dc.muted }} />
              <Tooltip contentStyle={{ background: isDark ? "#1E293B" : "#fff", border: `1px solid ${dc.border}`, borderRadius: "12px" }} />
              <Bar dataKey="inscrits" fill={T.indigo} radius={[6, 6, 0, 0]} name="Inscrits" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Profile donut */}
        <Card isDark={isDark} className="p-6">
          <h2 className="font-bold mb-4" style={{ color: dc.text }}>Répartition des profils</h2>
          {totals.students === 0 && <p className="text-sm mb-3" style={{ color: dc.muted }}>Aucun étudiant inscrit pour le moment.</p>}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="relative">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={data.profiles} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="count">
                    {data.profiles.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full min-w-36 space-y-4 sm:flex-1">
              {data.profiles.map(p => (
                <div key={p.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: p.color }} />
                      <span className="text-sm" style={{ color: dc.text }}>{p.name}</span>
                    </div>
                    <span className="text-sm font-bold tabular-nums">{percent(p.value)}</span>
                  </div>
                  <ProgressBar value={p.value} color={p.color} size="sm" />
                </div>
              ))}
              <p className="text-xs pt-2" style={{ color: dc.muted }}>Sur {totals.students.toLocaleString("fr-FR")} étudiants inscrits</p>
            </div>
          </div>
        </Card>
      </div>

      <section aria-label="Suivi de la plateforme" className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Card isDark={isDark} className="p-5">
          <h2 className="font-bold">Catalogue pédagogique</h2>
          <ul className="mt-3">
            {catalogue.map(({ label, value, href, icon: Icon }) => (
              <li key={href} className={cx("border-t", border)}>
                <Link href={href} className="flex items-center gap-2 py-3 text-sm hover:underline">
                  <Icon aria-hidden="true" size={16} style={{ color: dc.muted }} />
                  <span className="grow">{label}</span>
                  <strong className="tabular-nums">{number.format(value)}</strong>
                  <ArrowUpRight aria-hidden="true" size={13} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card isDark={isDark} className="p-5">
          <h2 className="font-bold">Matières les plus demandées</h2>
          <p className="mt-1 text-xs" style={{ color: dc.muted }}>Nouvelles inscriptions sur les 30 derniers jours</p>
          {indicators.popularSubjects.length ? (
            <ol className="mt-3 space-y-2 text-sm">
              {indicators.popularSubjects.map(item => (
                <li key={item.id} className="flex justify-between gap-3"><span>{item.name}</span><strong className="tabular-nums">{number.format(item.count)}</strong></li>
              ))}
            </ol>
          ) : <p className="mt-4 text-sm" style={{ color: dc.muted }}>Aucune inscription à une matière sur cette période.</p>}
        </Card>
        <Card isDark={isDark} className="p-5">
          <h2 className="font-bold"><Link href="/admin/ai" className="inline-flex items-center gap-2 hover:underline">
            <Brain aria-hidden="true" size={17} /> Assistant IA <ArrowUpRight aria-hidden="true" size={13} />
          </Link></h2>
          <p className="mt-1 text-xs" style={{ color: dc.muted }}>Sur les 7 derniers jours</p>
          <dl className="mt-3 space-y-3 text-sm">
            <div className={cx("flex items-center justify-between gap-3 border-t pt-3", border)}>
              <dt>Étudiants utilisateurs</dt><dd className="font-semibold tabular-nums">{number.format(indicators.aiStudents)}</dd>
            </div>
            <div className={cx("flex items-center justify-between gap-3 border-t pt-3", border)}>
              <dt>Taux d’échec</dt><dd className="text-right font-semibold">{indicators.aiFailureRate === null ? "Aucune requête" : percent(indicators.aiFailureRate)}</dd>
            </div>
          </dl>
        </Card>
      </section>

      <Card isDark={isDark} className="p-6">
        <h2 className="font-bold" style={{ color: dc.text }}>Étudiants par matière</h2>
        <p className="mt-1 text-sm" style={{ color: dc.muted }}>Effectifs des matières actives selon le parcours des étudiants.</p>
        {data.studentsBySubject.length > 0 ? (
          <div className="mt-4 max-h-96 overflow-y-auto">
            <ResponsiveContainer width="100%" height={Math.max(140, data.studentsBySubject.length * 36 + 32)}>
              <BarChart data={data.studentsBySubject} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={dc.border} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: dc.muted }} />
                <YAxis dataKey="name" type="category" width={155} interval={0} tick={{ fontSize: 11, fill: dc.muted }} />
                <Tooltip contentStyle={{ background: isDark ? "#1E293B" : "#fff", border: `1px solid ${dc.border}`, borderRadius: "12px" }} />
                <Bar dataKey="count" name="Étudiants" fill={T.indigo} radius={[0, 6, 6, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="mt-4 text-sm" style={{ color: dc.muted }}>Aucun étudiant associé à une matière active.</p>}
      </Card>

      {/* Recent users */}
      <Card isDark={isDark} className="p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Derniers inscrits</h2>
          <Link href="/admin/users" className={cx("inline-flex items-center gap-1 text-sm font-semibold hover:underline", isDark ? "text-indigo-300" : "text-indigo-700")}>Voir les étudiants <ArrowUpRight aria-hidden="true" size={14} /></Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={cx("border-b text-xs font-semibold uppercase tracking-wide", isDark ? "border-slate-700 text-slate-400" : "border-slate-100 text-slate-500")}>
                <th className="pb-3 text-left">Nom</th>
                <th className="pb-3 text-left">Niveau</th>
                <th className="pb-3 text-left">Inscription</th>
                <th className="pb-3 text-left">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: dc.border }}>
              {recentUsers.length === 0 && <tr><td colSpan={4} className="py-6 text-center" style={{ color: dc.muted }}>Aucun étudiant inscrit pour le moment.</td></tr>}
              {recentUsers.map(u => (
                <tr key={u.id}>
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-semibold" style={{ color: dc.text }}>{u.name}</div>
                        <div className="text-xs" style={{ color: dc.muted }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3"><Badge color="gray">{u.level.split(" – ")[0]}</Badge></td>
                  <td className="py-3 text-xs" style={{ color: dc.muted }}>{new Date(u.joined).toLocaleDateString("fr-FR")}</td>
                  <td className="py-3"><Badge color={u.status === "active" ? "green" : "gray"}>{u.status === "active" ? "Actif" : "Inactif"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
