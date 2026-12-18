"use client";

import React, { useState } from "react";
import {
  LogOut,
  BookOpen,
  Calendar,
  BarChart2,
  MessageSquare,
  Settings,
  ChevronRight,
  ChevronLeft,
  Brain,
  Target,
  Moon,
  Sun,
  Menu,
  Home,
  HelpCircle,
  Mail,
  MessageSquareQuote,
  FileCheck2,
} from "lucide-react";
import { type Page } from "@/lib/types";
import { studyLevelLabel } from "@/lib/studyProfiles";
import { cx, domainColors } from "@/lib/utils";
import ProfileAvatar from "@/components/ProfileAvatar";


// ─── App Shell & Sidebar ──────────────────────────────────

const NAV_ITEMS = [
  { id: "dashboard", label: "Tableau de bord", icon: Home },
  { id: "calendar", label: "Planning", icon: Calendar },
  { id: "library", label: "Espace de révision", icon: BookOpen },
  { id: "quiz", label: "Quiz", icon: HelpCircle },
  { id: "diagnostic", label: "Diagnostic", icon: Target },
  { id: "progress", label: "Statistiques", icon: BarChart2 },
  { id: "assistant", label: "Assistant IA", icon: MessageSquare },
  { id: "studyverify", label: "StudyVerify RAG", icon: FileCheck2 },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "reviews", label: "Avis", icon: MessageSquareQuote },
];

function Sidebar({ page, onNavigate, isDark, onToggleDark, collapsed, onToggle, user, onLogout }: {
  page: Page; onNavigate: (p: Page) => void; isDark: boolean; onToggleDark: () => void;
  collapsed: boolean; onToggle: () => void;
  user?: { nom: string; email: string; photoUrl?: string | null; studyProfile?: string | null; studyYear?: number | null; bacObtained?: boolean | null } | null; onLogout?: () => void;
}) {
  const [unreadMessages, setUnreadMessages] = useState(0);
  const dc = domainColors(isDark);
  React.useEffect(() => {
    let cancelled = false;
    const refresh = () => fetch("/api/messages").then(response => response.ok ? response.json() : null).then(data => {
      if (!cancelled) setUnreadMessages(data?.unreadCount ?? 0);
    }).catch(() => {});
    if (page === "messages") setUnreadMessages(0);
    else refresh();
    const timer = window.setInterval(refresh, 60000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [page]);
  return (
    <aside className={cx(
      "flex flex-col h-screen sticky top-0 border-r transition-all duration-300 z-30",
      isDark ? "bg-slate-900 border-slate-700/50" : "bg-white border-slate-200",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Logo */}
      <div className={cx("flex items-center gap-3 p-4 border-b", isDark ? "border-slate-700/50" : "border-slate-100")}>
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-200">
          <Brain size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-sm leading-none" style={{ color: dc.text }}>AI Study</div>
            <div className="text-xs mt-0.5" style={{ color: dc.muted }}>{user?.studyProfile ? studyLevelLabel(user) : "Planner"}</div>
          </div>
        )}
        <button
          onClick={onToggle}
          className={cx("ml-auto p-1 rounded-lg hover:bg-slate-100 transition-colors", isDark && "hover:bg-slate-700")}
        >
          {collapsed ? <ChevronRight size={16} className="text-slate-400" /> : <ChevronLeft size={16} className="text-slate-400" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as Page)}
              className={cx(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer",
                active
                  ? "bg-indigo-600 text-white shadow-sm"
                  : isDark
                    ? "text-slate-300 hover:bg-slate-700/60 hover:text-slate-100"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                collapsed && "justify-center"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {item.id === "messages" && unreadMessages > 0 && <span className={cx("ml-auto min-w-5 h-5 px-1 rounded-full text-[11px] font-bold flex items-center justify-center", active ? "bg-white text-indigo-700" : "bg-indigo-600 text-white")}>{unreadMessages > 9 ? "9+" : unreadMessages}</span>}
              {!collapsed && item.id === "assistant" && (
                <span className="ml-auto w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className={cx("p-3 border-t space-y-1", isDark ? "border-slate-700/50" : "border-slate-100")}>
        <button
          onClick={onToggleDark}
          className={cx(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
            isDark ? "text-slate-300 hover:bg-slate-700/60" : "text-slate-600 hover:bg-slate-50",
            collapsed && "justify-center"
          )}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          {!collapsed && <span>{isDark ? "Mode clair" : "Mode sombre"}</span>}
        </button>
        <button
          onClick={() => onNavigate("settings")}
          className={cx(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
            page === "settings"
              ? "bg-indigo-600 text-white"
              : isDark ? "text-slate-300 hover:bg-slate-700/60" : "text-slate-600 hover:bg-slate-50",
            collapsed && "justify-center"
          )}
        >
          <Settings size={18} />
          {!collapsed && <span>Paramètres</span>}
        </button>
        {onLogout && (
          <button
            onClick={onLogout}
            className={cx(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
              isDark ? "text-slate-300 hover:bg-slate-700/60" : "text-slate-600 hover:bg-slate-50",
              collapsed && "justify-center"
            )}
          >
            <LogOut size={18} />
            {!collapsed && <span>Déconnexion</span>}
          </button>
        )}
        <div className={cx("flex items-center gap-3 px-3 py-2.5 rounded-xl", collapsed && "justify-center")}>
          <ProfileAvatar name={user?.nom ?? ""} photoUrl={user?.photoUrl} className="size-10 rounded-full text-sm ring-1 ring-slate-500/20" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate" style={{ color: dc.text }}>{user?.nom ?? "Étudiant"}</div>
              <div className="text-xs truncate" style={{ color: dc.muted }}>{user?.email ?? ""}</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default function AppShell({ page, onNavigate, isDark, onToggleDark, user, onLogout, children }: {
  page: Page; onNavigate: (p: Page) => void; isDark: boolean; onToggleDark: () => void;
  user?: { nom: string; email: string; photoUrl?: string | null; studyProfile?: string | null; studyYear?: number | null; bacObtained?: boolean | null } | null; onLogout?: () => void; children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dc = domainColors(isDark);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: dc.bg, color: dc.text, fontFamily: "Inter, sans-serif" }}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar page={page} onNavigate={onNavigate} isDark={isDark} onToggleDark={onToggleDark} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} user={user} onLogout={onLogout} />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-50">
            <Sidebar page={page} onNavigate={(p) => { onNavigate(p); setMobileOpen(false); }} isDark={isDark} onToggleDark={onToggleDark} collapsed={false} onToggle={() => setMobileOpen(false)} user={user} onLogout={onLogout} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <div className={cx(
          "md:hidden flex items-center gap-3 px-4 py-3 border-b",
          isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"
        )}>
          <button onClick={() => setMobileOpen(true)} className="p-1.5 rounded-lg hover:bg-slate-100">
            <Menu size={20} style={{ color: dc.text }} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Brain size={14} className="text-white" />
            </div>
            <span className="font-bold text-sm" style={{ color: dc.text }}>AI Study Planner</span>
          </div>
          <button onClick={() => onNavigate("assistant")} className="ml-auto p-1.5 rounded-lg hover:bg-slate-100">
            <MessageSquare size={20} style={{ color: dc.text }} />
          </button>
          {user && <button type="button" onClick={() => onNavigate("settings")} aria-label="Ouvrir les paramètres du profil"
            className="grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-indigo-500">
            <ProfileAvatar name={user.nom} photoUrl={user.photoUrl} className="size-8 rounded-full text-xs" />
          </button>}
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
