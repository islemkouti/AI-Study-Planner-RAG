"use client";

import React, { useEffect, useState } from "react";
import { Search, Trash2, Edit3, Users } from "lucide-react";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { cx, domainColors } from "@/lib/utils";
import { Btn, Badge, Card } from "@/components/ui";
import { type AdminStudent } from "@/lib/adminData";
import { ADMIN_STUDENT_LEVEL_GROUPS, UNASSIGNED_LEVEL } from "@/lib/adminStudentPath";

type StudentForm = { name: string; email: string; levelKey: string };
const inputClass = (isDark: boolean) => cx("w-full rounded-xl border px-3 py-2 text-sm", isDark ? "bg-slate-700 border-slate-600 text-slate-100" : "bg-slate-50 border-slate-200");

export default function AdminUsersPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"tous" | "active" | "inactive">("tous");
  const [filterLevel, setFilterLevel] = useState("tous");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminStudent | null>(null);
  const [form, setForm] = useState<StudentForm>({ name: "", email: "", levelKey: UNASSIGNED_LEVEL.key });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadStudents() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/students");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de charger les étudiants.");
      setStudents(data.students);
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur de chargement."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void loadStudents(); }, []);

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "tous" || s.status === filterStatus;
    const matchLevel = filterLevel === "tous" || s.levelKey === filterLevel || s.levelKey?.startsWith(`${filterLevel}:`);
    return matchSearch && matchStatus && matchLevel;
  });

  function openEdit(student: AdminStudent) {
    setEditing(student);
    setForm({ name: student.name, email: student.email, levelKey: student.levelKey ?? UNASSIGNED_LEVEL.key });
    setError(""); setShowForm(true);
  }

  async function saveStudent() {
    setSaving(true); setError("");
    try {
      if (!editing) return;
      const response = await fetch(`/api/admin/students/${editing.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, email: form.email,
          ...(form.levelKey !== (editing.levelKey ?? UNASSIGNED_LEVEL.key) ? { levelKey: form.levelKey } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible d'enregistrer l'étudiant.");
      setStudents(prev => prev.map(s => s.id === editing.id ? { ...s, ...data.student } : s));
      setShowForm(false); setEditing(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur d'enregistrement."); }
    finally { setSaving(false); }
  }

  async function deleteStudent(id: number) {
    setError("");
    try {
      const response = await fetch(`/api/admin/students/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de supprimer l'étudiant.");
      setStudents(prev => prev.filter(s => s.id !== id)); setDeleteId(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur de suppression."); setDeleteId(null); }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {deleteId !== null && <ConfirmModal isDark={isDark} title="Supprimer l'utilisateur ?" message="Cette action est irréversible. L'étudiant et ses données seront supprimés de la plateforme." onConfirm={() => void deleteStudent(deleteId)} onCancel={() => setDeleteId(null)} />}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-bold" style={{ color: dc.text }}>Utilisateurs</h1><p className="text-sm" style={{ color: dc.muted }}>{students.length} étudiants inscrits sur la plateforme.</p></div>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {showForm && <Card isDark={isDark} className="p-5">
        <h3 className="font-bold mb-4" style={{ color: dc.text }}>Modifier l’étudiant</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
          <label className="text-xs font-semibold" style={{ color: dc.muted }}>Nom complet<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Prénom Nom" className={`${inputClass(isDark)} mt-1`} /></label>
          <label className="text-xs font-semibold" style={{ color: dc.muted }}>Email<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@exemple.com" className={`${inputClass(isDark)} mt-1`} /></label>
          <label className="text-xs font-semibold" style={{ color: dc.muted }}>Parcours d’études<select value={form.levelKey} onChange={e => setForm({ ...form, levelKey: e.target.value })} className={`${inputClass(isDark)} mt-1`}>
            <option value={UNASSIGNED_LEVEL.key}>{UNASSIGNED_LEVEL.label}</option>
            {ADMIN_STUDENT_LEVEL_GROUPS.map(group => <optgroup key={group.label} label={group.label}>
              {group.options.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
            </optgroup>)}
          </select></label>
        </div>
        {form.levelKey.startsWith("bac:") && form.levelKey !== editing?.levelKey &&
          <p className="mb-4 text-xs" style={{ color: dc.muted }}>L’étudiant complétera les informations du bac requises à sa prochaine connexion.</p>}
        <div className="flex gap-2"><Btn variant="ghost" size="sm" onClick={() => { setShowForm(false); setEditing(null); }}>Annuler</Btn><Btn variant="primary" size="sm" onClick={() => void saveStudent()} disabled={saving || !form.name.trim() || !form.email.trim()}>{saving ? "Enregistrement…" : "Enregistrer"}</Btn></div>
      </Card>}

      <Card isDark={isDark} className="p-4"><div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un étudiant..." className={cx("w-full rounded-xl border pl-9 pr-3 py-2 text-sm", isDark ? "bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400" : "bg-slate-50 border-slate-200")} /></div>
        <div className={cx("flex rounded-xl border overflow-hidden text-sm font-semibold", isDark ? "border-slate-700" : "border-slate-200")}>{(["tous", "active", "inactive"] as const).map(f => <button key={f} onClick={() => setFilterStatus(f)} className={cx("px-4 py-2 transition-colors capitalize", filterStatus === f ? "bg-indigo-600 text-white" : isDark ? "text-slate-300 hover:bg-slate-700" : "text-slate-600 hover:bg-slate-50")}>{f === "tous" ? "Tous" : f === "active" ? "Actifs" : "Inactifs"}</button>)}</div>
        <select aria-label="Filtrer par parcours" value={filterLevel} onChange={e => setFilterLevel(e.target.value)} className={cx("rounded-xl border px-3 py-2 text-sm", isDark ? "bg-slate-700 border-slate-600 text-slate-200" : "bg-slate-50 border-slate-200")}><option value="tous">Tous les parcours</option><option value="ingenieur">Cycle ingénieur</option><option value="bac">Baccalauréat</option><option value={UNASSIGNED_LEVEL.key}>{UNASSIGNED_LEVEL.label}</option></select>
      </div></Card>

      <Card isDark={isDark} className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm"><thead className={cx("border-b", isDark ? "border-slate-700" : "border-slate-100")}><tr className={cx("text-xs font-semibold uppercase tracking-wide", isDark ? "text-slate-400" : "text-slate-500")}>
        <th className="px-5 py-3 text-left">Étudiant</th><th className="px-5 py-3 text-left">Parcours</th><th className="px-5 py-3 text-left">Sessions</th><th className="px-5 py-3 text-left">Statut</th><th className="px-5 py-3 text-left">Actions</th>
      </tr></thead><tbody className={cx("divide-y", isDark ? "divide-slate-700/50" : "divide-slate-50")}>
        {loading ? <tr><td colSpan={5} className="px-5 py-10 text-center" style={{ color: dc.muted }}>Chargement des étudiants…</td></tr> : filtered.map(u => <tr key={u.id} className={cx("transition-colors", isDark ? "hover:bg-slate-700/30" : "hover:bg-slate-50")}>
          <td className="px-5 py-3"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{u.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}</div><div><div className="font-semibold" style={{ color: dc.text }}>{u.name}</div><div className="text-xs" style={{ color: dc.muted }}>{u.email}</div></div></div></td>
          <td className="px-5 py-3"><Badge color={u.levelKey?.startsWith("ingenieur:") ? "indigo" : u.levelKey?.startsWith("bac:") ? "teal" : "gray"}>{u.level}</Badge></td>
          <td className="px-5 py-3 font-semibold" style={{ color: dc.text }}>{u.sessions}</td>
          <td className="px-5 py-3"><Badge color={u.status === "active" ? "green" : "gray"}>{u.status === "active" ? "Actif" : "Inactif"}</Badge></td>
          <td className="px-5 py-3"><div className="flex gap-1"><button onClick={() => openEdit(u)} className={cx("p-1.5 rounded-lg transition-colors", isDark ? "hover:bg-slate-700 text-slate-400" : "hover:bg-slate-100 text-slate-400 hover:text-indigo-600")} title="Modifier"><Edit3 size={14} /></button><button onClick={() => setDeleteId(u.id)} className={cx("p-1.5 rounded-lg transition-colors text-slate-400 hover:text-red-500", isDark ? "hover:bg-red-950/30" : "hover:bg-red-50")} title="Supprimer"><Trash2 size={14} /></button></div></td>
        </tr>)}
      </tbody></table>{!loading && filtered.length === 0 && <div className="py-12 text-center" style={{ color: dc.muted }}><Users size={32} className="mx-auto mb-3 opacity-30" /><p className="text-sm">Aucun étudiant trouvé.</p></div>}</div></Card>
    </div>
  );
}
