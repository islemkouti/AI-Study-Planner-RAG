"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle, LoaderCircle } from "lucide-react";
import { cx, domainColors } from "@/lib/utils";
import { Btn, Card } from "@/components/ui";
import ProfilePhotoEditor from "@/components/ProfilePhotoEditor";
import { useSession } from "@/lib/useSession";

type Profile = { nom: string; email: string };

export default function AdminProfilePage({ isDark, onToggleDark }: { isDark: boolean; onToggleDark: () => void; onLogout: () => void }) {
  const dc = domainColors(isDark);
  const { user } = useSession();
  const [profile, setProfile] = useState<Profile>({ nom: "", email: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => { setPhotoUrl(user?.photoUrl ?? null); }, [user?.id, user?.photoUrl]);

  useEffect(() => {
    fetch("/api/admin/profile")
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Impossible de charger le profil.");
        setProfile(data.profile);
      })
      .catch(e => setError(e instanceof Error ? e.message : "Impossible de charger le profil."))
      .finally(() => setLoading(false));
  }, []);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de sauvegarder le profil.");
      setProfile({ nom: data.user.nom, email: data.user.email });
      window.dispatchEvent(new Event("session-user-updated"));
      setSaved(true);
      window.setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible de sauvegarder le profil.");
    } finally {
      setSaving(false);
    }
  }

  function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
    return (
      <button type="button" aria-label="Basculer le mode sombre" aria-pressed={value} onClick={onChange} className={cx("relative inline-flex w-11 h-6 rounded-full transition-colors cursor-pointer", value ? "bg-indigo-600" : isDark ? "bg-slate-600" : "bg-slate-300")}>
        <span className={cx("absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all", value ? "left-6" : "left-1")} />
      </button>
    );
  }

  const inputClass = cx("w-full rounded-xl border px-3 py-2.5 text-sm", isDark ? "bg-slate-700 border-slate-600 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-900");

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Paramètres du profil</h1>
        <p className="text-sm" style={{ color: dc.muted }}>Gérez votre compte administrateur.</p>
      </div>

      <Card isDark={isDark} className="p-6">
        <h2 className="font-bold mb-5" style={{ color: dc.text }}>Informations du compte</h2>
        <div style={{ color: dc.text }}>
          <ProfilePhotoEditor key={user?.id} name={profile.nom || user?.nom || ""} photoUrl={photoUrl}
            disabled={user?.role !== "ADMIN"}
            onChange={url => { setPhotoUrl(url); window.dispatchEvent(new Event("session-user-updated")); }} />
        </div>
        <div className="mb-4">
          <div>
            <p className="font-bold" style={{ color: dc.text }}>{profile.nom || (loading ? "Chargement…" : "Administrateur")}</p>
            <p className="text-sm" style={{ color: dc.muted }}>{profile.email}</p>
            <p className="text-xs mt-1" style={{ color: dc.muted }}>Administrateur de plateforme</p>
          </div>
        </div>
        {saved && <div className="flex items-center gap-2 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm mb-4"><CheckCircle size={15} />Profil mis à jour avec succès.</div>}
        {error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-4">{error}</div>}
        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <label htmlFor="admin-name" className="text-sm font-semibold mb-1.5 block" style={{ color: dc.text }}>Nom complet</label>
            <input id="admin-name" required minLength={2} maxLength={100} value={profile.nom} onChange={e => setProfile({ ...profile, nom: e.target.value })} className={inputClass} disabled={loading || saving} />
          </div>
          <div>
            <label htmlFor="admin-email" className="text-sm font-semibold mb-1.5 block" style={{ color: dc.text }}>Adresse email</label>
            <input id="admin-email" type="email" required maxLength={254} value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} className={inputClass} disabled={loading || saving} />
          </div>
          <Btn type="submit" variant="primary" size="sm" disabled={loading || saving}>
            {saving && <LoaderCircle size={15} className="animate-spin" />}Sauvegarder
          </Btn>
        </form>
      </Card>

      <Card isDark={isDark} className="p-6">
        <h2 className="font-bold mb-5" style={{ color: dc.text }}>Apparence</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold" style={{ color: dc.text }}>Mode sombre</p>
            <p className="text-xs" style={{ color: dc.muted }}>Thème sombre pour l'interface admin</p>
          </div>
          <Toggle value={isDark} onChange={onToggleDark} />
        </div>
      </Card>
    </div>
  );
}
