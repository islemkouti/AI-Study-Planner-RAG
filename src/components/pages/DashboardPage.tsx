"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Brain,
  Clock,
  TrendingUp,
  Bell,
  CheckCheck,
  Flame,
  Mail,
  Settings,
  Trophy,
  Play
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from "recharts";
import { type Page } from "@/lib/types";
import { T } from "@/lib/data";
import { cx, domainColors } from "@/lib/utils";
import { Btn, Badge, ProgressBar, StatusBadge, Card } from "@/components/ui";
import { readStudyPlan, saveStudyPlan } from "@/lib/studyPlan";
import { useStudentDashboard } from "@/lib/useStudentDashboard";
import { saveProgress } from "@/lib/saveProgress";
import { useStudentProgress } from "@/lib/useStudentProgress";
import { useSession } from "@/lib/useSession";
import { ACTIVITY_NOTIFICATIONS_EVENT, markActivityNotificationRead, markAllActivityNotificationsRead, readActivityNotifications, type ActivityNotification } from "@/lib/notifications";

type AdminMessageNotification = { id: number; contenu: string; createdAt: string; readAt: string | null; sender: { nom: string; role: "ADMIN" | "ETUDIANT" } };


// ─── Dashboard Page ───────────────────────────────────────

export default function DashboardPage({ isDark, onNavigate }: { isDark: boolean; onNavigate: (p: Page) => void }) {
  const dc = domainColors(isDark);
  const { subjects: SUBJECTS } = useStudentProgress();
  const { user } = useSession();
  const [activityNotifications, setActivityNotifications] = useState<ActivityNotification[]>([]);
  const [adminMessages, setAdminMessages] = useState<AdminMessageNotification[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { data: dashboard, error: dashboardError, loading: dashboardLoading } = useStudentDashboard();
  const [completing, setCompleting] = useState<number | null>(null);
  const [activityError, setActivityError] = useState("");
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    const refreshActivity = () => setActivityNotifications(readActivityNotifications(user.id));
    const refreshMessages = async () => {
      try {
        const response = await fetch("/api/messages");
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled) setAdminMessages(Array.isArray(data.messages) ? data.messages.filter((message: AdminMessageNotification) => message.sender.role === "ADMIN") : []);
      } catch { /* The rest of the dashboard remains available if notifications cannot load. */ }
    };
    refreshActivity();
    void refreshMessages();
    const interval = window.setInterval(refreshMessages, 30000);
    window.addEventListener(ACTIVITY_NOTIFICATIONS_EVENT, refreshActivity);
    window.addEventListener("storage", refreshActivity);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener(ACTIVITY_NOTIFICATIONS_EVENT, refreshActivity);
      window.removeEventListener("storage", refreshActivity);
    };
  }, [user?.id]);
  const today = new Date().toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" });
  const todaySessions = dashboard?.todaySessions ?? [];
  const readiness = dashboard?.readiness ?? [];
  async function completeSession(id: number) {
    if (completing !== null) return;
    setCompleting(id); setActivityError("");
    try {
      await saveProgress({ type: "session", sessionId: id });
      saveStudyPlan(readStudyPlan().filter(session => session.id !== id));
    } catch (error) { setActivityError(error instanceof Error ? error.message : "Validation impossible."); }
    finally { setCompleting(null); }
  }
  const unreadNotificationCount = adminMessages.filter(message => !message.readAt).length + activityNotifications.filter(notification => !notification.readAt).length;

  function markAllNotificationsRead() {
    if (!user) return;
    markAllActivityNotificationsRead(user.id);
    setActivityNotifications(current => current.map(notification => ({ ...notification, readAt: notification.readAt ?? new Date().toISOString() })));
    void fetch("/api/messages", { method: "PATCH" }).then(response => {
      if (response.ok) setAdminMessages(current => current.map(message => ({ ...message, readAt: message.readAt ?? new Date().toISOString() })));
    });
  }

  function openActivityNotification(notification: ActivityNotification) {
    if (user) {
      markActivityNotificationRead(user.id, notification.id);
      setActivityNotifications(current => current.map(item => item.id === notification.id ? { ...item, readAt: item.readAt ?? new Date().toISOString() } : item));
    }
    setNotificationsOpen(false);
    onNavigate("settings");
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Bonjour{user?.nom ? `, ${user.nom}` : ""} 👋</h1>
          <p className="text-sm mt-1 capitalize" style={{ color: dc.muted }}>{today}</p>
        </div>
        <div className="relative">
          <button type="button" aria-label={unreadNotificationCount ? `Notifications, ${unreadNotificationCount} non lues` : "Notifications"} aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(open => !open)} className={cx("p-2.5 rounded-xl border transition-colors relative", isDark ? "border-slate-700 hover:bg-slate-700" : "border-slate-200 hover:bg-slate-100")}>
            <Bell size={18} style={{ color: dc.muted }} />
            {unreadNotificationCount > 0 && <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}</span>}
          </button>
          {notificationsOpen && <div className={cx("absolute right-0 top-12 z-40 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border shadow-xl", isDark ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200")}>
            <div className={cx("flex items-center justify-between gap-3 px-4 py-3 border-b", isDark ? "border-slate-700" : "border-slate-100")}>
              <div><h2 className="font-bold text-sm" style={{ color: dc.text }}>Notifications</h2><p className="text-xs" style={{ color: dc.muted }}>{unreadNotificationCount ? `${unreadNotificationCount} non lue${unreadNotificationCount > 1 ? "s" : ""}` : "Tout est à jour"}</p></div>
              {unreadNotificationCount > 0 && <button type="button" onClick={markAllNotificationsRead} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"><CheckCheck size={14} /> Tout lire</button>}
            </div>
            <div className="max-h-96 overflow-y-auto divide-y" style={{ borderColor: dc.border }}>
              {[...adminMessages.map(message => ({ kind: "message" as const, id: String(message.id), title: `Message de ${message.sender.nom}`, body: message.contenu, createdAt: message.createdAt, readAt: message.readAt, unread: !message.readAt })), ...activityNotifications.map(notification => ({ kind: "activity" as const, id: notification.id, title: notification.title, body: notification.body, createdAt: notification.createdAt, readAt: notification.readAt, unread: !notification.readAt }))]
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 8)
                .map(notification => <button key={`${notification.kind}-${notification.id}`} type="button" onClick={() => notification.kind === "message" ? (setNotificationsOpen(false), onNavigate("messages")) : openActivityNotification(notification)} className={cx("w-full text-left px-4 py-3 flex gap-3 hover:bg-slate-50 transition-colors", isDark && "hover:bg-slate-800", notification.unread && (isDark ? "bg-indigo-950/30" : "bg-indigo-50/60"))}>
                  <span className={cx("mt-0.5 w-8 h-8 shrink-0 rounded-lg flex items-center justify-center", notification.kind === "message" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600")}>{notification.kind === "message" ? <Mail size={15} /> : <Settings size={15} />}</span>
                  <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="text-sm font-semibold truncate" style={{ color: dc.text }}>{notification.title}</span>{notification.unread && <span className="w-2 h-2 shrink-0 rounded-full bg-indigo-600" />}</span><span className="mt-0.5 block text-xs line-clamp-2" style={{ color: dc.muted }}>{notification.body}</span><time className="mt-1 block text-[10px]" style={{ color: dc.muted }}>{new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(notification.createdAt))}</time></span>
                </button>)}
              {!adminMessages.length && !activityNotifications.length && <p className="px-4 py-8 text-center text-sm" style={{ color: dc.muted }}>Aucune notification pour le moment.</p>}
            </div>
            <button type="button" onClick={() => { setNotificationsOpen(false); onNavigate("messages"); }} className={cx("w-full px-4 py-3 text-center text-sm font-semibold text-indigo-600 border-t hover:bg-slate-50", isDark && "border-slate-700 hover:bg-slate-800")}><Mail size={14} className="inline mr-2" />Voir les messages</button>
          </div>}
        </div>
      </div>

      {/* AI Recommendation banner */}
      {dashboardLoading && <p role="status" style={{ color: dc.muted }}>Chargement de vos activités enregistrées…</p>}
      {dashboardError && <p role="alert" className="text-red-500">{dashboardError}</p>}
      {activityError && <p role="alert" className="text-red-500">{activityError}</p>}
      <div className="rounded-2xl p-5 flex items-center gap-4"
        style={{ background: `linear-gradient(135deg, ${T.indigo}18, ${T.teal}12)`, border: `1px solid ${T.indigo}30` }}>
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-200">
          <Brain size={22} className="text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-bold" style={{ color: T.indigo }}>{dashboard?.reminder.title ?? "Votre prochaine révision"}</span>
            {dashboard && <span className="text-xs px-2 py-0.5 rounded-full font-semibold text-white" style={{ background: dashboard.reminder.kind === "exam" || dashboard.reminder.kind === "quiz" ? T.orange : T.teal }}>{dashboard.reminder.badge}</span>}
          </div>
          <p className="text-sm" style={{ color: dc.text }}>
            {dashboard?.reminder.message ?? "Vos prochaines révisions seront proposées à partir de votre progression enregistrée."}
          </p>
        </div>
        {dashboard && <Link href={dashboard.reminder.href} className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700">{dashboard.reminder.action}</Link>}
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Prochain examen", value: dashboard ? dashboard.nextExam ? `J-${dashboard.nextExam.days}` : "Aucun" : "…", sub: dashboard?.nextExam ? `${dashboard.nextExam.title} · ${new Date(dashboard.nextExam.date).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}` : "Ajoutez vos examens dans le planning", icon: Clock, color: T.red, bg: "#FEE2E2" },
          { label: "Progression des révisions", value: dashboard ? `${dashboard.progressPercent}%` : "…", sub: `${dashboard?.startedChapters ?? 0} / ${dashboard?.totalChapters ?? 0} chapitres commencés`, icon: TrendingUp, color: T.teal, bg: T.tealLight },
          { label: "Série actuelle", value: dashboard ? `${dashboard.currentStreak} jour(s)` : "…", sub: `Record : ${dashboard?.bestStreak ?? 0} jour(s)`, icon: Flame, color: T.amber, bg: T.amberLight },
          { label: "Points d’activité", value: dashboard ? `${dashboard.xp} XP` : "…", sub: `Niveau ${dashboard?.level ?? 1} · ${dashboard?.activitiesToday ?? 0} activité(s) aujourd’hui`, icon: Trophy, color: T.indigo, bg: T.indigoLight },
        ].map(card => {
          const Icon = card.icon;
          return (
            <Card key={card.label} isDark={isDark} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                  <Icon size={20} style={{ color: card.color }} />
                </div>
              </div>
              <div className="text-2xl font-black" style={{ color: dc.text }}>{card.value}</div>
              <div className="text-xs mt-1" style={{ color: dc.muted }}>{card.label}</div>
              <div className="text-xs mt-0.5 font-medium" style={{ color: card.color }}>{card.sub}</div>
            </Card>
          );
        })}
      </div>
      <Card isDark={isDark} className="p-5 space-y-3">
        <div className="flex flex-wrap justify-between gap-2 text-sm" style={{ color: dc.text }}><span>{dashboard?.courses ?? 0} fiches révisées</span><span>{dashboard?.quizzes ?? 0} quiz terminés</span><span>{dashboard?.flashcards ?? 0} cartes révisées</span><span>{dashboard?.sessions ?? 0} séances validées</span><span>{((dashboard?.minutes ?? 0) / 60).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} h de séances validées</span></div>
        <ProgressBar value={dashboard?.levelProgress ?? 0} color={T.indigo} size="md" />
        <p className="text-xs" style={{ color: dc.muted }}>100 XP par niveau. Première validation d’une fiche : 5 XP ; carte révisée : 2 XP par carte et session de cartes ; séance terminée : 10 XP ; quiz terminé : 10 à 20 XP selon le résultat. Les points récompensent l’activité. La progression des chapitres combine fiches (+5), cartes (+2), séances ciblées (+10) et meilleur résultat aux quiz, dans la limite de 100 %.</p>
        <p className="text-xs" style={{ color: dc.muted }}>Dernier quiz : {dashboard?.lastQuizScore == null ? "aucun quiz terminé" : `${dashboard.lastQuizScore} % de bonnes réponses`}. Les activités sont cumulées sur votre compte ; l’avancement des chapitres concerne votre parcours actuel.</p>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's timeline */}
        <div className="lg:col-span-2">
          <Card isDark={isDark} className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg" style={{ color: dc.text }}>Séances d'aujourd'hui</h2>
              <Btn variant="ghost" size="sm" onClick={() => onNavigate("calendar")}>Voir le planning <ChevronRight size={15} /></Btn>
            </div>
            <div className="space-y-3">
              {todaySessions.length === 0 && <p className="text-sm py-5 text-center" style={{ color: dc.muted }}>Aucune séance prévue aujourd’hui.</p>}
              {todaySessions.map((s, i) => (
                <div key={i} className={cx("flex items-center gap-4 p-4 rounded-xl", isDark ? "bg-slate-700/50" : "bg-slate-50")}>
                  <div className="text-right flex-shrink-0 w-16">
                    <div className="text-sm font-bold" style={{ color: dc.text }}>{s.time}</div>
                    <div className="text-xs" style={{ color: dc.muted }}>{s.duration}</div>
                  </div>
                  <div className="w-1 self-stretch rounded-full" style={{ background: s.color }} />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm" style={{ color: dc.text }}>{s.subject}</div>
                    <div className="text-xs" style={{ color: dc.muted }}>{s.chapter}</div>
                  </div>
                  <Badge color={s.type === "cours" ? "indigo" : s.type === "quiz" ? "amber" : s.type === "TD" ? "teal" : "purple"}>
                    {s.type}
                  </Badge>
                  <button type="button" disabled={completing !== null} onClick={() => completeSession(s.id)} aria-label={`Terminer la séance de ${s.subject}`} className={cx("px-3 py-2 text-xs font-semibold rounded-lg transition-colors", isDark ? "hover:bg-slate-600 text-indigo-300" : "hover:bg-slate-200 text-indigo-700")}>
                    {completing === s.id ? "Enregistrement…" : "Terminée"}
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Readiness donut */}
        <div>
          <Card isDark={isDark} className="p-6">
            <h2 className="font-bold text-lg mb-5" style={{ color: dc.text }}>Avancement des chapitres</h2>
            <div className="relative">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={readiness} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={3} dataKey="count">
                    {readiness.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <div className="text-3xl font-black" style={{ color: dc.text }}>{dashboard ? `${dashboard.progressPercent}%` : "…"}</div>
                <div className="text-xs" style={{ color: dc.muted }}>global</div>
              </div>
            </div>
            <div className="space-y-2 mt-4">
              {readiness.map(d => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: d.color }} />
                  <span className="text-sm flex-1" style={{ color: dc.text }}>{d.name}</span>
                  <span className="text-sm font-bold" style={{ color: d.color }}>{d.value}%</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Subject progress */}
      <Card isDark={isDark} className="p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg" style={{ color: dc.text }}>Progression par matière</h2>
          <Btn variant="ghost" size="sm" onClick={() => onNavigate("subjects")}>Voir détails <ChevronRight size={15} /></Btn>
        </div>
        <div className="space-y-4">
          {SUBJECTS.map(s => {
            const Icon = s.icon;
            const status = !s.evaluated ? "non-evalue" : s.progress >= 70 ? "fort" : s.progress >= 55 ? "moyen" : "faible";
            return (
              <div key={s.id} className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
                  <Icon size={18} style={{ color: s.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold truncate" style={{ color: dc.text }}>{s.name}</span>
                    <div className="flex items-center gap-2 ml-2">
                      <StatusBadge status={status} />
                      <span className="text-sm font-bold" style={{ color: s.color }}>{s.progress}%</span>
                    </div>
                  </div>
                  <ProgressBar value={s.progress} color={s.color} size="md" />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      <Card isDark={isDark} className="p-6 space-y-3">
        <h2 className="font-bold text-lg" style={{ color: dc.text }}>Activités récentes</h2>
        {!dashboard?.recent.length && <p className="text-sm" style={{ color: dc.muted }}>Validez une fiche, terminez une séance ou un quiz pour commencer votre historique.</p>}
        {dashboard?.recent.map(activity => <div key={activity.id} className="flex items-center justify-between gap-3 text-sm" style={{ color: dc.text }}><div>{activity.kind === "course" ? "Fiche révisée" : activity.kind === "quiz" ? "Quiz terminé" : activity.kind === "flashcard" ? "Carte révisée" : "Séance terminée"} · {activity.subject}{activity.chapter && ` · ${activity.chapter}`}<p className="text-xs" style={{ color: dc.muted }}>{new Date(activity.date).toLocaleString("fr-FR", { timeZone: "Europe/Paris" })}</p></div><span className="shrink-0 font-bold text-indigo-500">+{activity.points} XP</span></div>)}
      </Card>
    </div>
  );
}
