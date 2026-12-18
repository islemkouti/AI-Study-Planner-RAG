"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Settings,
  ChevronRight,
  ChevronLeft,
  Brain,
  Target,
  FileText,
  Moon,
  Sun,
  Menu,
  Home,
  LogOut,
  HelpCircle,
  Users,
  Shield,
  Mail,
  MessageSquareQuote,
} from "lucide-react";
import { type AdminPage } from "@/lib/types";
import { type SessionUser } from "@/lib/useSession";
import ProfileAvatar from "@/components/ProfileAvatar";
import { T } from "@/lib/data";
import { cx, domainColors } from "@/lib/utils";


// ─── Admin Sidebar ────────────────────────────────────────

const ADMIN_NAV: { id: AdminPage; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: "admin-dashboard", label: "Tableau de bord", icon: Home },
  { id: "admin-users", label: "Utilisateurs", icon: Users },
  { id: "admin-subjects", label: "Matières & Chapitres", icon: BookOpen },
  { id: "admin-resources", label: "Ressources pédagogiques", icon: FileText },
  { id: "admin-quiz", label: "Quiz & Questions", icon: HelpCircle },
  { id: "admin-orientation", label: "Orientation", icon: Target },
  { id: "admin-ai", label: "Supervision IA", icon: Brain },
  { id: "admin-messages", label: "Messagerie", icon: Mail },
  { id: "admin-reviews", label: "Avis", icon: MessageSquareQuote },
];

function AdminSidebar({ adminPage, onNavigate, isDark, onToggleDark, collapsed, onToggle, onLogout, user }: {
  adminPage: AdminPage; onNavigate: (p: AdminPage) => void; isDark: boolean;
  onToggleDark: () => void; collapsed: boolean; onToggle: () => void; onLogout: () => void; user: SessionUser;
}) {
  const dc = domainColors(isDark);
  return (
    <aside className={cx(
      "flex flex-col h-screen sticky top-0 border-r transition-all duration-300 z-30",
      isDark ? "bg-slate-900 border-slate-700/50" : "bg-white border-slate-200",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Logo */}
      <div className={cx("flex items-center gap-3 p-4 border-b", isDark ? "border-slate-700/50" : "border-slate-100")}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg" style={{ background: "linear-gradient(135deg, #1E1B4B, #4F46E5)" }}>
          <Shield size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-xs leading-none" style={{ color: dc.text }}>AI Study Planner</div>
            <div className="text-xs mt-0.5 font-semibold" style={{ color: T.indigo }}>Administration</div>
          </div>
        )}
        <button onClick={onToggle} className={cx("ml-auto p-1 rounded-lg hover:bg-slate-100 transition-colors", isDark && "hover:bg-slate-700")}>
          {collapsed ? <ChevronRight size={16} className="text-slate-400" /> : <ChevronLeft size={16} className="text-slate-400" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {ADMIN_NAV.map(item => {
          const Icon = item.icon;
          const active = adminPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cx(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer",
                active ? "text-white shadow-sm" : isDark ? "text-slate-300 hover:bg-slate-700/60 hover:text-slate-100" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                collapsed && "justify-center"
              )}
              style={active ? { background: "linear-gradient(135deg, #312E81, #4F46E5)" } : undefined}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className={cx("p-3 border-t space-y-1", isDark ? "border-slate-700/50" : "border-slate-100")}>
        <button
          onClick={() => onNavigate("admin-profile")}
          className={cx("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all", adminPage === "admin-profile" ? "text-white" : isDark ? "text-slate-300 hover:bg-slate-700/60" : "text-slate-600 hover:bg-slate-50", collapsed && "justify-center")}
          style={adminPage === "admin-profile" ? { background: "linear-gradient(135deg, #312E81, #4F46E5)" } : undefined}
        >
          <Settings size={18} />
          {!collapsed && <span>Paramètres</span>}
        </button>
        <button onClick={onToggleDark} className={cx("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all", isDark ? "text-slate-300 hover:bg-slate-700/60" : "text-slate-600 hover:bg-slate-50", collapsed && "justify-center")}>
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          {!collapsed && <span>{isDark ? "Mode clair" : "Mode sombre"}</span>}
        </button>
        <div className={cx("flex items-center gap-3 px-3 py-2", collapsed && "justify-center")}>
          <ProfileAvatar name={user.nom} photoUrl={user.photoUrl} className="size-10 rounded-full text-sm ring-1 ring-slate-500/20" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: dc.text }}>{user.nom}</div>
              <div className="text-xs truncate" style={{ color: dc.muted }}>{user.email}</div>
            </div>
          )}
          {!collapsed && (
            <button onClick={onLogout} className="p-1 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors" title="Déconnexion">
              <LogOut size={14} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

export default function AdminShell({ adminPage, onNavigate, isDark, onToggleDark, onLogout, user, children }: {
  adminPage: AdminPage; onNavigate: (p: AdminPage) => void; isDark: boolean;
  onToggleDark: () => void; onLogout: () => void; user: SessionUser; children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dc = domainColors(isDark);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: dc.bg, color: dc.text, fontFamily: "Inter, sans-serif" }}>
      <div className="hidden md:flex">
        <AdminSidebar adminPage={adminPage} onNavigate={p => { onNavigate(p); setMobileOpen(false); }} isDark={isDark} onToggleDark={onToggleDark} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} onLogout={onLogout} user={user} />
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-50">
            <AdminSidebar adminPage={adminPage} onNavigate={p => { onNavigate(p); setMobileOpen(false); }} isDark={isDark} onToggleDark={onToggleDark} collapsed={false} onToggle={() => setMobileOpen(false)} onLogout={onLogout} user={user} />
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className={cx("md:hidden flex items-center gap-3 px-4 py-3 border-b", isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white")}>
          <button onClick={() => setMobileOpen(true)} className="p-1.5 rounded-lg hover:bg-slate-100"><Menu size={20} style={{ color: dc.text }} /></button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #312E81, #4F46E5)" }}><Shield size={14} className="text-white" /></div>
            <span className="font-bold text-sm" style={{ color: dc.text }}>Admin — AI Study Planner</span>
          </div>
          <button type="button" onClick={() => onNavigate("admin-profile")} aria-label="Ouvrir les paramètres du profil"
            className="ml-auto grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-indigo-500">
            <ProfileAvatar name={user.nom} photoUrl={user.photoUrl} className="size-8 rounded-full text-xs" />
          </button>
        </div>
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
