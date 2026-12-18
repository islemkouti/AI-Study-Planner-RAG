"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  Check,
  AlertCircle,
  Eye,
  RefreshCcw,
  Shield,
  EyeOff,
  Lock
} from "lucide-react";
import { T } from "@/lib/data";
import { cx } from "@/lib/utils";


export default function AdminLoginPage({ onAuth, onBack }: { onAuth: () => void; onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError("");
    if (!email || !password) { setError("Veuillez remplir tous les champs."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? "Identifiants incorrects."); return; }
      if (data.user?.role !== "ADMIN") {
        await fetch("/api/auth/logout", { method: "POST" });
        setError("Ce compte n'a pas les droits administrateur.");
        return;
      }
      onAuth();
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Left panel */}
      <div className="hidden lg:flex w-[420px] flex-shrink-0 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: `linear-gradient(145deg, #1E1B4B 0%, #312E81 50%, ${T.indigo} 100%)` }}>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Shield size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl text-white">AI Study Planner</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-white/80 text-xs font-semibold mb-8">
            <Lock size={12} />
            Espace sécurisé — Réservé aux administrateurs
          </div>
          <h2 className="text-3xl font-bold text-white leading-tight mb-4">
            Panneau d'administration
          </h2>
          <p className="text-indigo-200 text-sm leading-relaxed">
            Gérez les utilisateurs, les matières, les ressources pédagogiques et les paramètres de la plateforme.
          </p>
        </div>
        <div className="relative z-10 grid grid-cols-2 gap-3">
          {[
            { v: "415", l: "Étudiants inscrits" }, { v: "5", l: "Matières actives" },
            { v: "127", l: "Ressources en ligne" }, { v: "2 340", l: "Quiz générés" },
          ].map(s => (
            <div key={s.l} className="bg-white/10 rounded-xl p-4">
              <div className="text-2xl font-black text-white">{s.v}</div>
              <div className="text-indigo-200 text-xs mt-1">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="absolute top-32 -right-8 w-32 h-32 rounded-full bg-white/5" />
      </div>

      {/* Right – form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-sm">
          <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition-colors mb-8">
            <ChevronLeft size={16} /> Retour à la connexion étudiant
          </button>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-4" style={{ background: T.indigoLight, color: T.indigo }}>
              <Shield size={13} /> Espace Administrateur
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Connexion Admin</h1>
            <p className="text-slate-500 text-sm">Accès réservé au personnel autorisé.</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-5">
              <AlertCircle size={15} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Adresse email</label>
              <input
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="admin-login-password" className="text-sm font-semibold text-slate-700">Mot de passe</label>
                <a href="/auth?forgot" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">Mot de passe oublié ?</a>
              </div>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPwd ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                  className="password-with-toggle w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <button type="button" aria-controls="admin-login-password" aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setShowPwd(visible => !visible)} className="absolute inset-y-0 right-0 z-10 flex cursor-pointer items-center rounded-r-xl px-3 text-slate-500 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600">
                  {showPwd ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <div
                onClick={() => setRemember(!remember)}
                className={cx("w-5 h-5 rounded border-2 flex items-center justify-center transition-all flex-shrink-0", remember ? "border-indigo-500 bg-indigo-500" : "border-slate-300")}
              >
                {remember && <Check size={11} className="text-white" />}
              </div>
              <span className="text-sm text-slate-600">Se souvenir de moi</span>
            </label>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-white text-sm transition-all disabled:opacity-60"
            style={{ background: `linear-gradient(135deg, #1E1B4B, ${T.indigo})` }}
          >
            {loading ? <><RefreshCcw size={16} className="animate-spin" /> Connexion...</> : <><Shield size={16} /> Accéder au panneau admin</>}
          </button>

          <p className="text-center text-xs text-slate-400 mt-6">
            Accès protégé · Toute tentative non autorisée est enregistrée.
          </p>
        </div>
      </div>
    </div>
  );
}
