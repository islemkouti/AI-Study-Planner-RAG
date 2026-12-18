"use client";

import React, { useEffect, useState } from "react";
import { cx, domainColors } from "@/lib/utils";
import { useSession } from "@/lib/useSession";
import { ENGINEERING_SPECIALTIES } from "@/lib/engineeringSpecialties";
import { addActivityNotification } from "@/lib/notifications";
import { Btn, Card } from "@/components/ui";
import ProfilePhotoEditor from "@/components/ProfilePhotoEditor";

type Notifications = { sessions: boolean; exams: boolean; quiz: boolean; progress: boolean };
type Profile = { nom: string; email: string; filiere: { nom: string } | null };
const DEFAULT_NOTIFICATIONS: Notifications = { sessions: true, exams: true, quiz: false, progress: true };

export default function SettingsPage({ isDark, onToggleDark }: { isDark: boolean; onToggleDark: () => void }) {
  const dc = domainColors(isDark);
  const { user } = useSession();
  const [notifs, setNotifs] = useState<Notifications>(DEFAULT_NOTIFICATIONS);
  const [profile, setProfile] = useState<Profile>({ nom: "", email: "", filiere: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const userId = user?.id;

  useEffect(() => { setPhotoUrl(user?.photoUrl ?? null); }, [userId, user?.photoUrl]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const storageKey = `student-notifications-${userId}`;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") setNotifs({ ...DEFAULT_NOTIFICATIONS, ...parsed });
      }
    } catch { /* Ignore invalid local preferences and use defaults. */ }
    fetch("/api/student/settings")
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Impossible de charger le profil.");
        if (!cancelled) setProfile(data.profile);
      })
      .catch(error => { if (!cancelled) setMessage(error.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [userId]);

  function toggleNotification(key: keyof Notifications) {
    const updated = { ...notifs, [key]: !notifs[key] };
    setNotifs(updated);
    if (user) {
      try {
        localStorage.setItem(`student-notifications-${user.id}`, JSON.stringify(updated));
        const label = { sessions: "Rappels de séances", exams: "Rappels d'examens", quiz: "Quiz du jour", progress: "Résumé hebdomadaire" }[key];
        addActivityNotification(user.id, "Préférences mises à jour", `${label} ${updated[key] ? "activés" : "désactivés"}.`);
      } catch { setMessage("Le navigateur n'a pas pu enregistrer les préférences."); }
    }
    setMessage("");
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/student/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nom: profile.nom, email: profile.email }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "La sauvegarde a échoué.");
      setProfile(data.profile);
      setMessage("Profil sauvegardé.");
      if (user) addActivityNotification(user.id, "Profil mis à jour", "Vos informations de compte ont été enregistrées.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "La sauvegarde a échoué."); }
    finally { setSaving(false); }
  }

  function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: () => void }) {
    return <button type="button" role="switch" aria-label={label} aria-checked={value} onClick={onChange} className={cx("relative inline-flex w-11 h-6 shrink-0 rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2", value ? "bg-indigo-600" : isDark ? "bg-slate-600" : "bg-slate-300")}><span className={cx("absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all", value ? "left-6" : "left-1")} /></button>;
  }

  const inputClass = cx("w-full rounded-xl border px-3 py-2.5 text-sm", isDark ? "bg-slate-700 border-slate-600 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-900");

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div><h1 className="text-2xl font-bold" style={{ color: dc.text }}>Paramètres</h1><p className="text-sm" style={{ color: dc.muted }}>Gérez votre profil et vos préférences.</p></div>
      {message && <p role="status" className="text-sm" style={{ color: message.includes("échoué") || message.includes("Impossible") || message.includes("utilisée") ? "#dc2626" : dc.muted }}>{message}</p>}

      <Card isDark={isDark} className="p-6">
        <h2 className="font-bold mb-5" style={{ color: dc.text }}>Profil</h2>
        <div style={{ color: dc.text }}>
          <ProfilePhotoEditor key={userId} name={profile.nom || user?.nom || ""} photoUrl={photoUrl} disabled={!user}
            onChange={url => { setPhotoUrl(url); window.dispatchEvent(new Event("session-user-updated")); }} />
        </div>
        <div className="mb-4">
          <div>
            <p className="font-bold" style={{ color: dc.text }}>{profile.nom || "Étudiant"}</p>
            {user?.studyProfile === "ingenieur" && user.studyYear === 1 ? (
              <>
                <p className="text-sm" style={{ color: dc.muted }}>Génie informatique</p>
                {user.orientationRecommendation && <p className="text-sm" style={{ color: dc.muted }}>
                  Piste pour la 2e année · {ENGINEERING_SPECIALTIES.find(item => item.id === user.orientationRecommendation)?.name}
                </p>}
              </>
            ) : profile.filiere && <p className="text-sm" style={{ color: dc.muted }}>Spécialité actuelle · {profile.filiere.nom}</p>}
          </div>
        </div>
        <form onSubmit={saveProfile} className="space-y-4">
          <div><label htmlFor="student-name" className="text-sm font-semibold mb-1.5 block" style={{ color: dc.text }}>Nom complet</label><input id="student-name" required minLength={2} maxLength={100} value={profile.nom} disabled={loading} onChange={e => setProfile({ ...profile, nom: e.target.value })} className={inputClass} /></div>
          <div><label htmlFor="student-email" className="text-sm font-semibold mb-1.5 block" style={{ color: dc.text }}>Adresse email</label><input id="student-email" required type="email" maxLength={254} value={profile.email} disabled={loading} onChange={e => setProfile({ ...profile, email: e.target.value })} className={inputClass} /></div>
          <Btn type="submit" variant="primary" size="sm" disabled={loading || saving}>{saving ? "Enregistrement…" : "Sauvegarder"}</Btn>
        </form>
      </Card>

      <Card isDark={isDark} className="p-6">
        <h2 className="font-bold mb-5" style={{ color: dc.text }}>Notifications</h2>
        <div className="space-y-4">{[
          { key: "sessions" as const, label: "Rappels de séances", desc: "30 min avant chaque session planifiée" },
          { key: "exams" as const, label: "Rappels d'examens", desc: "J-7, J-3 et J-1 avant chaque examen" },
          { key: "quiz" as const, label: "Quiz du jour", desc: "Rappel quotidien pour votre quiz de révision" },
          { key: "progress" as const, label: "Résumé hebdomadaire", desc: "Rapport de progression chaque dimanche" },
        ].map(n => <div key={n.key} className="flex items-center justify-between gap-4"><div><p className="text-sm font-semibold" style={{ color: dc.text }}>{n.label}</p><p className="text-xs" style={{ color: dc.muted }}>{n.desc}</p></div><Toggle label={n.label} value={notifs[n.key]} onChange={() => toggleNotification(n.key)} /></div>)}</div>
      </Card>

      <Card isDark={isDark} className="p-6"><h2 className="font-bold mb-5" style={{ color: dc.text }}>Apparence</h2><div className="flex items-center justify-between"><div><p className="text-sm font-semibold" style={{ color: dc.text }}>Mode sombre</p><p className="text-xs" style={{ color: dc.muted }}>Interface en thème sombre</p></div><Toggle label="Mode sombre" value={isDark} onChange={onToggleDark} /></div></Card>

    </div>
  );
}
