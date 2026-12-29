"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, Brain, Eye, EyeOff } from "lucide-react";
import { T } from "@/lib/data";
import { Btn, Input } from "@/components/ui";

export default function AuthPage({ mode, googleAction, onModeChange, onAuth }: { mode: "login" | "signup"; googleAction: string; onModeChange: (m: "login" | "signup") => void; onAuth: (user: { role: "ADMIN" | "ETUDIANT"; studyProfile?: string | null; studyYear?: number | null; specialty?: string | null; bacObtained?: boolean | null }) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSending, setForgotSending] = useState(false);
  const [forgotMessage, setForgotMessage] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [resetPreviewUrl, setResetPreviewUrl] = useState("");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("forgot")) setForgotOpen(true);
    if (window.location.hash === "#google-error") setError("La connexion Google a échoué. Réessayez.");
    if (window.location.hash === "#google-not-configured") setError("La connexion Google doit être configurée avec un Client ID et un Client Secret.");
    if (window.location.hash === "#google-invalid-client") setError("Google a refusé les identifiants OAuth. Vérifiez que l’ID et le secret client correspondent au même client Google Cloud.");
    if (window.location.hash === "#google-unreachable") setError("Le serveur de l’application ne parvient pas à joindre Google. Réessayez lorsque la connexion est rétablie.");
    if (window.location.hash === "#google-expired") setError("Google a refusé le code de connexion. Relancez la connexion depuis cette page.");
    if (window.location.hash === "#google-terms-required") setTermsError(true);
  }, []);

  async function submit() {
    if (!acceptedTerms || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "login" ? { email, password } : { nom: name, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? "Une erreur est survenue."); return; }
      onAuth(data.user);
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setLoading(false);
    }
  }

  async function requestPasswordReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (forgotSending) return;
    setForgotSending(true);
    setForgotMessage("");
    setForgotError("");
    setResetPreviewUrl("");
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible d'envoyer le lien.");
      setForgotMessage(data.message);
      setResetPreviewUrl(data.previewUrl || "");
    } catch (cause) {
      setForgotError(cause instanceof Error ? cause.message : "Impossible d'envoyer le lien.");
    } finally {
      setForgotSending(false);
    }
  }

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="hidden lg:flex lg:flex-[1.05] relative flex-col justify-between p-12 xl:p-16 overflow-hidden text-white"
        style={{ background: `linear-gradient(140deg, ${T.indigo} 0%, #5B56E8 48%, ${T.teal} 125%)` }}>
        <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.45) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.45) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        <div className="absolute -right-32 -top-24 h-[28rem] w-[28rem] rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-8 h-[22rem] w-[22rem] rounded-full border border-white/10" />
        <div className="absolute bottom-16 -left-24 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/15 ring-1 ring-white/20 flex items-center justify-center"><Brain size={21} className="text-white" /></div>
          <div><span className="block font-bold text-lg tracking-tight">AI Study Planner</span><span className="block text-[11px] text-white/70 tracking-[0.16em] uppercase">Révision intelligente</span></div>
        </div>
        <div className="relative z-10 max-w-xl py-12">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-teal-100 mb-5">Votre réussite commence ici</p>
          <h2 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.12] mb-5">Apprenez avec confiance. <span className="text-teal-200">Progressez avec méthode.</span></h2>
          <p className="text-white/80 leading-7 max-w-md">Retrouvez vos ressources et vos outils dans un espace simple, conçu pour vous accompagner à chaque étape.</p>
          <div className="relative mt-10 max-w-md overflow-hidden rounded-2xl border border-white/20 bg-white/[0.08] p-6 backdrop-blur-sm">
            <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/15" />
            <div className="absolute -right-3 -top-9 h-32 w-32 rounded-full border border-white/15" />
            <div className="relative z-10 flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20"><Brain size={26} /></div>
              <div><p className="text-sm font-semibold text-white">Tout pour apprendre et progresser</p><p className="mt-1 text-xs leading-5 text-white/70">Des outils réunis dans un seul espace.</p></div>
            </div>
            <div className="relative z-10 mt-6 grid grid-cols-3 gap-2">
              {["Cours", "Quiz", "Progression"].map((item, index) => <div key={item} className="rounded-xl border border-white/10 bg-white/[0.08] px-3 py-3 text-center"><span className={`mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-lg ${index === 1 ? "bg-teal-300/20" : "bg-white/15"}`}><span className={`h-2 w-2 rounded-full ${index === 1 ? "bg-teal-200" : "bg-white"}`} /></span><span className="text-[11px] font-medium text-white/85">{item}</span></div>)}
            </div>
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap gap-x-7 gap-y-2 text-xs text-white/75"><span>Ressources de cours</span><span>Quiz interactifs</span><span>Assistant IA</span></div>
      </div>

      <div className="flex-1 lg:flex-[0.95] flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <div className="mb-6 flex items-center gap-3 lg:hidden"><div className="flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ background: `linear-gradient(135deg, ${T.indigo}, ${T.teal})` }}><Brain size={19} /></div><span className="font-bold text-slate-900">AI Study Planner</span></div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">{mode === "login" ? "Bon retour 👋" : "Créer un compte"}</h1>
            <p className="text-slate-500 text-sm">{mode === "login" ? "Connectez-vous à votre espace de révision" : "Commencez votre aventure de révision intelligente"}</p>
          </div>
          <form id="google-auth-form" method="post" action={googleAction} onSubmit={event => {
            if (!acceptedTerms) {
              event.preventDefault();
              setTermsError(true);
              document.getElementById("auth-accepted-terms")?.focus();
            }
          }}>
          <button type="submit" className="w-full flex cursor-pointer items-center justify-center gap-3 px-4 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors mb-6">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continuer avec Google
          </button>
          </form>
          <div className="relative mb-6"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div><div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-slate-400 font-medium">ou par email</span></div></div>
          <div className="space-y-4">
            {mode === "signup" && <Input label="Nom complet" placeholder="Votre nom complet" value={name} onChange={setName} />}
            <Input label="Adresse email" type="email" placeholder="demo@example.com" value={email} onChange={setEmail} />
            <div><div className="flex items-center justify-between mb-1.5"><label htmlFor="auth-password" className="block text-sm font-semibold text-slate-700">Mot de passe</label>{mode === "login" && <button type="button" onClick={() => { setForgotEmail(email); setForgotMessage(""); setForgotError(""); setResetPreviewUrl(""); setForgotOpen(true); }} className="text-xs text-indigo-600 font-medium hover:text-indigo-700">Mot de passe oublié ?</button>}</div>
              <div className="relative"><input id="auth-password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} className="password-with-toggle w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" />
                <button type="button" onClick={() => setShowPassword(visible => !visible)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} aria-controls="auth-password" className="absolute inset-y-0 right-0 z-10 flex cursor-pointer items-center rounded-r-xl px-3 text-slate-500 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600">{showPassword ? <Eye size={18} /> : <EyeOff size={18} />}</button></div>
            </div>
          </div>
          <label className="flex items-center gap-2 mt-4 cursor-pointer">
            <input id="auth-accepted-terms" form="google-auth-form" name="acceptedTerms" value="yes" type="checkbox" checked={acceptedTerms} aria-describedby={termsError ? "auth-terms-error" : undefined} onChange={event => { setAcceptedTerms(event.target.checked); setTermsError(false); }} className="rounded text-indigo-600" />
            <span className="text-xs text-slate-500">J’accepte les <a href="#" className="text-indigo-600 underline">conditions d’utilisation</a></span>
          </label>
          {termsError && <p id="auth-terms-error" role="alert" className="mt-2 text-sm text-red-700">Cochez la case pour continuer avec Google.</p>}
          {error && <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mt-4"><AlertCircle size={15} className="flex-shrink-0" />{error}</div>}
          <Btn variant="primary" size="lg" onClick={submit} disabled={loading || !acceptedTerms} className="w-full mt-6">{loading ? "Veuillez patienter..." : mode === "login" ? "Se connecter" : "Créer mon compte"}</Btn>
          <p className="text-center text-sm text-slate-500 mt-6">{mode === "login" ? "Pas encore de compte ? " : "Déjà un compte ? "}<button onClick={() => onModeChange(mode === "login" ? "signup" : "login")} className="text-indigo-600 font-semibold hover:text-indigo-700">{mode === "login" ? "S'inscrire" : "Se connecter"}</button></p>
        </div>
      </div>
      {forgotOpen && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="forgot-password-title">
        <form onSubmit={requestPasswordReset} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
          <h2 id="forgot-password-title" className="text-xl font-bold text-slate-900">Réinitialiser le mot de passe</h2>
          <p className="mt-2 mb-5 text-sm leading-6 text-slate-500">Saisissez l’adresse email de votre compte. Nous vous enverrons un lien sécurisé valable 30 minutes.</p>
          <Input label="Adresse email" type="email" placeholder="demo@example.com" value={forgotEmail} onChange={setForgotEmail} />
          {forgotMessage && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{forgotMessage}</p>}
          {resetPreviewUrl && <a href={resetPreviewUrl} className="mt-3 block break-all text-sm font-semibold text-indigo-600 underline">Ouvrir le lien de test local</a>}
          {forgotError && <p role="alert" className="mt-4 text-sm text-red-600">{forgotError}</p>}
          <div className="mt-6 flex justify-end gap-3"><Btn type="button" variant="secondary" size="sm" onClick={() => setForgotOpen(false)}>Fermer</Btn><Btn type="submit" variant="primary" size="sm" disabled={forgotSending || !forgotEmail.trim()}>{forgotSending ? "Envoi…" : "Envoyer le lien"}</Btn></div>
        </form>
      </div>}
    </div>
  );
}


