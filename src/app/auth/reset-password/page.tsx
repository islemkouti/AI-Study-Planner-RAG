"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Brain } from "lucide-react";
import { T } from "@/lib/data";
import { Btn } from "@/components/ui";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de réinitialiser le mot de passe.");
      setMessage(data.message);
      setPassword("");
      setConfirmation("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de réinitialiser le mot de passe.");
    } finally {
      setSaving(false);
    }
  }

  return <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4" style={{ fontFamily: "Inter, sans-serif" }}>
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-9">
      <div className="mb-7 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ background: `linear-gradient(135deg, ${T.indigo}, ${T.teal})` }}><Brain size={20} /></div><span className="font-bold text-slate-900">AI Study Planner</span></div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Sécurité du compte</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Choisir un nouveau mot de passe</h1>
      <p className="mt-2 mb-6 text-sm leading-6 text-slate-500">Votre nouveau mot de passe doit contenir entre 8 et 128 caractères.</p>
      {!token && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">Le lien est invalide. Demandez un nouveau lien de réinitialisation.</p>}
      {token && !message && <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold text-slate-700">Nouveau mot de passe<input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10" /></label>
        <label className="block text-sm font-semibold text-slate-700">Confirmer le mot de passe<input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={confirmation} onChange={event => setConfirmation(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10" /></label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <Btn type="submit" variant="primary" size="lg" className="w-full justify-center" disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer le nouveau mot de passe"}</Btn>
      </form>}
      {message && <div role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"><p>{message}</p><Link href="/auth#login" className="mt-3 inline-block font-semibold text-indigo-600 underline">Se connecter</Link></div>}
      {!message && <Link href="/auth#login" className="mt-5 inline-block text-sm font-medium text-slate-500 hover:text-indigo-600">Retour à la connexion</Link>}
    </section>
  </main>;
}

