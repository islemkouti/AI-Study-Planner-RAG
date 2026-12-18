"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  RefreshCw,
  Search,
  Plus,
  Trash2,
  Pencil
} from "lucide-react";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { T } from "@/lib/data";
import { cx, domainColors } from "@/lib/utils";
import { Btn, Badge, Card } from "@/components/ui";
import { type AdminSubjectItem } from "@/lib/adminData";
const customGroup = "Matières personnalisées";

const normalize = (value: string) => value.toLocaleLowerCase("fr").normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();

export default function AdminSubjectsPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const [subjects, setSubjects] = useState<AdminSubjectItem[]>([]);
  const [selected, setSelected] = useState<AdminSubjectItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [newSubject, setNewSubject] = useState({ name: "", color: T.indigo });
  const [newChapter, setNewChapter] = useState("");
  const [deleteChapter, setDeleteChapter] = useState<{ subjectId: string; chapter: string } | null>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [chapterSearch, setChapterSearch] = useState("");
  const detailsRef = useRef<HTMLElement>(null);
  const subjectNameRef = useRef<HTMLInputElement>(null);
  const inputClass = cx("rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500",
    isDark ? "border-slate-600 bg-slate-900 text-slate-100" : "border-slate-200 bg-white text-slate-900");
  const borderClass = isDark ? "border-slate-700" : "border-slate-200";

  async function loadSubjects(signal?: AbortSignal) {
    const response = await fetch("/api/admin/subjects", { cache: "no-store", signal });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Chargement impossible.");
    if (signal?.aborted) return;
    setSubjects(result.subjects);
    setSelected(current => current ? result.subjects.find((s: AdminSubjectItem) => s.id === current.id) ?? null : null);
  }
  useEffect(() => {
    const controller = new AbortController();
    loadSubjects(controller.signal).catch(cause => {
      if (!controller.signal.aborted) setError(cause.message);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (showAdd) subjectNameRef.current?.focus();
  }, [showAdd, editingSubjectId]);

  async function mutate(payload: Record<string, unknown>) {
    if (busy) return false;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/subjects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Modification impossible.");
      await loadSubjects();
      if (payload.action === "sync") setNotice(`${result.subjects} matières et ${result.chapters} chapitres synchronisés.`);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Modification impossible.");
      return false;
    } finally { setBusy(false); }
  }

  async function saveSubject() {
    if (!newSubject.name.trim()) return;
    if (await mutate({ action: editingSubjectId ? "update" : "create", id: editingSubjectId, name: newSubject.name, color: newSubject.color })) {
      setGroupFilter(customGroup);
      setSearch("");
      closeSubjectForm();
    }
  }

  function editSubject(subject: AdminSubjectItem) {
    setSelected(subject);
    setEditingSubjectId(subject.id);
    setNewSubject({ name: subject.name, color: subject.color });
    setShowAdd(true);
  }

  async function activateSubject(id: string) {
    await mutate({ action: "activate", id });
  }

  function closeSubjectForm() {
    setShowAdd(false);
    setEditingSubjectId(null);
    setNewSubject({ name: "", color: T.indigo });
  }

  async function deleteSubjectConfirm(id: string) {
    if (await mutate({ action: "delete", id })) setDeleteId(null);
  }

  async function addChapter() {
    if (!newChapter.trim() || !selected) return;
    if (await mutate({ action: "addChapter", id: selected.id, name: newChapter })) {
      setNewChapter("");
      setChapterSearch("");
    }
  }

  async function deleteChapterConfirm() {
    if (!deleteChapter) return;
    if (await mutate({ action: "deleteChapter", id: deleteChapter.subjectId, name: deleteChapter.chapter })) setDeleteChapter(null);
  }
  const query = normalize(search);
  const groups = new Map<string, AdminSubjectItem[]>();
  for (const subject of subjects) {
    const group = subject.group;
    const items = groups.get(group) ?? [];
    items.push(subject);
    groups.set(group, items);
  }
  const sortedGroups = [...groups].sort(([a], [b]) => a.localeCompare(b, "fr"));
  const visibleGroups = sortedGroups
    .filter(([group]) => groupFilter ? group === groupFilter : group !== customGroup)
    .map(([group, items]) => ({
      group,
      items: items.filter(subject => [group, subject.name, subject.id, ...subject.chapters].some(value => normalize(value).includes(query))),
    }))
    .filter(({ items }) => items.length > 0);
  const chapterQuery = normalize(chapterSearch);
  const matchingChapters = selected?.chapters
    .map((name, index) => ({ name, index }))
    .filter(({ name }) => normalize(name).includes(chapterQuery)) ?? [];

  function selectSubject(subject: AdminSubjectItem) {
    setSelected(subject);
    const matchesSubject = [subject.name, subject.id, subject.group].some(value => normalize(value).includes(query));
    setChapterSearch(matchesSubject ? "" : search.trim());
    setNewChapter("");
    if (!window.matchMedia("(min-width: 1280px)").matches) {
      requestAnimationFrame(() => detailsRef.current?.scrollIntoView({ block: "start" }));
    }
  }

  const selectedDetails = selected && (
    <>
      <div className={cx("border-b pb-5", borderClass)}>
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl" style={{ background: selected.color + "20" }}>
            <BookOpen size={19} style={{ color: selected.color }} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium" style={{ color: dc.muted }}>{selected.group}</p>
            <h2 className="mt-1 break-words text-xl font-bold" style={{ color: dc.text }}>{selected.name}</h2>
          </div>
          <Badge color={selected.custom ? selected.active ? "green" : "gray" : "indigo"}>{selected.custom ? selected.active ? "Active" : "Inactive" : "Programme étudiant"}</Badge>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
          {[
            ["Chapitres", selected.chapterCount],
            [selected.custom ? "Étudiants inscrits" : "Étudiants du parcours", selected.studentCount],
            ["Score moyen", `${selected.avgScore} %`],
          ].map(([label, value]) => (
            <div key={label} className={cx("rounded-lg border p-2.5 sm:p-3", borderClass)}>
              <dt className="text-xs" style={{ color: dc.muted }}>{label}</dt>
              <dd className="mt-1 font-bold" style={{ color: dc.text }}>{value}</dd>
            </div>
          ))}
        </dl>
        {selected.custom && <div className="mt-4 flex flex-wrap gap-2">
          <Btn variant="secondary" size="sm" onClick={() => editSubject(selected)}><Pencil size={14} /> Modifier</Btn>
          {!selected.active && <Btn variant="secondary" size="sm" onClick={() => activateSubject(selected.id)}>Activer</Btn>}
          <Btn variant="ghost" size="sm" className={isDark ? "text-red-300 hover:bg-red-950/40" : "text-red-700 hover:bg-red-50"} onClick={() => setDeleteId(selected.id)}><Trash2 size={14} /> Supprimer la matière</Btn>
        </div>}
      </div>
      <div className="mt-5 mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold" style={{ color: dc.text }}>Chapitres</h3>
        <input aria-label="Filtrer les chapitres de cette matière" value={chapterSearch} onChange={event => setChapterSearch(event.target.value)} placeholder="Filtrer les chapitres…" className={cx("w-full sm:w-52", inputClass)} />
      </div>
      <ol className="space-y-2 mb-4 max-h-80 overflow-y-auto">
        {matchingChapters.map(({ name: c, index: i }) => (
          <li key={i} className={cx("flex items-center gap-3 px-4 py-3 rounded-xl", isDark ? "bg-slate-700/50" : "bg-slate-50")}>
            <span className="w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center flex-shrink-0" style={{ background: selected.color + "20", color: selected.color }}>{i + 1}</span>
            <span className="flex-1 text-sm" style={{ color: dc.text }}>{c}</span>
            {selected.custom && <button type="button" aria-label={`Supprimer le chapitre ${c}`} onClick={() => setDeleteChapter({ subjectId: selected.id, chapter: c })} className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
              <Trash2 size={13} />
            </button>}
          </li>
        ))}
      </ol>
      {matchingChapters.length === 0 && <p className="mb-4 text-sm" style={{ color: dc.muted }}>{selected.chapters.length ? "Aucun chapitre trouvé." : "Aucun chapitre pour cette matière."}</p>}
      {selected.custom && <form onSubmit={event => { event.preventDefault(); void addChapter(); }} className={cx("flex flex-wrap gap-2 border-t pt-4", borderClass)}>
        <input aria-label="Nom du nouveau chapitre" value={newChapter} onChange={event => setNewChapter(event.target.value)} placeholder="Nom du nouveau chapitre" className={cx("min-w-32 flex-1", inputClass)} />
        <Btn type="submit" variant="primary" size="sm" disabled={!newChapter.trim()}><Plus size={15} /> Ajouter un chapitre</Btn>
      </form>}
    </>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {deleteId && <ConfirmModal isDark={isDark} title="Supprimer la matière ?" message="Tous les chapitres et les données associées seront supprimés." onConfirm={() => deleteSubjectConfirm(deleteId)} onCancel={() => setDeleteId(null)} />}
      {deleteChapter && <ConfirmModal isDark={isDark} title="Supprimer ce chapitre ?" message={`Le chapitre "${deleteChapter.chapter}" sera supprimé définitivement.`} onConfirm={deleteChapterConfirm} onCancel={() => setDeleteChapter(null)} />}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Matières & Chapitres</h1>
          <p className="text-sm" style={{ color: dc.muted }}>Consultez les matières et les chapitres affichés aux étudiants pour chaque parcours.</p>
        </div>
        <Btn variant="primary" disabled={busy} onClick={() => { closeSubjectForm(); setShowAdd(true); }}><Plus size={16} /> Matière personnalisée</Btn>
      </div>

      <Card isDark={isDark} className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium" style={{ color: dc.text }}>
            {subjects.filter(subject => !subject.custom).length} matières du programme <span style={{ color: dc.muted }}>· {subjects.filter(subject => !subject.custom).reduce((sum, subject) => sum + subject.chapterCount, 0)} chapitres</span>
          </p>
          <Btn variant="secondary" size="sm" disabled={busy || loading} onClick={() => mutate({ action: "sync" })}>
            <RefreshCw size={14} /> Synchroniser le catalogue
          </Btn>
        </div>
      </Card>
      {loading && <p role="status" style={{ color: dc.muted }}>Chargement du catalogue…</p>}
      {notice && <p role="status" className="text-sm" style={{ color: dc.muted }}>{notice}</p>}
      {error && <div role="alert" className="text-red-500">{error} <button onClick={() => { setError(""); loadSubjects().catch(cause => setError(cause.message)); }}>Réessayer</button></div>}
      {!loading && !error && visibleGroups.length === 0 && <p style={{ color: dc.muted }}>Aucune matière trouvée.</p>}
      <fieldset disabled={busy} className="min-w-0 space-y-5">
      {showAdd && (
        <Card isDark={isDark} className="p-5">
          <h3 className="font-bold mb-4" style={{ color: dc.text }}>{editingSubjectId ? "Modifier la matière" : "Nouvelle matière"}</h3>
          <form onSubmit={event => { event.preventDefault(); void saveSubject(); }} className="flex flex-wrap items-end gap-3">
            <div className="flex-1">
              <label htmlFor="admin-subject-name" className="mb-1 block text-xs font-semibold" style={{ color: dc.muted }}>Nom de la matière</label>
              <input ref={subjectNameRef} id="admin-subject-name" required value={newSubject.name} onChange={e => setNewSubject({ ...newSubject, name: e.target.value })} placeholder="Physique" className={cx("w-full", inputClass)} />
            </div>
            <div>
              <p id="admin-subject-color" className="mb-1 text-xs font-semibold" style={{ color: dc.muted }}>Couleur</p>
              <div role="group" aria-labelledby="admin-subject-color" className="flex flex-wrap gap-2">
                {[[T.indigo, "Indigo"], [T.teal, "Turquoise"], [T.amber, "Ambre"], [T.orange, "Orange"], [T.purple, "Violet"], [T.green, "Vert"]].map(([color, label]) => (
                  <button key={color} type="button" aria-label={label} aria-pressed={newSubject.color === color} onClick={() => setNewSubject({ ...newSubject, color })} className={cx("size-7 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500", newSubject.color === color && "ring-2 ring-indigo-500 ring-offset-2")} style={{ background: color }} />
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Btn variant="ghost" size="sm" onClick={closeSubjectForm}>Annuler</Btn>
              <Btn type="submit" variant="primary" size="sm" disabled={!newSubject.name.trim()}>{editingSubjectId ? "Enregistrer" : "Créer"}</Btn>
            </div>
          </form>
        </Card>
      )}

      {!loading && (
        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(290px,2fr)_minmax(0,3fr)]">
          <Card isDark={isDark} className="min-w-0 overflow-hidden">
            <div className={cx("space-y-3 border-b p-4", borderClass)}>
              <h2 className="font-semibold" style={{ color: dc.text }}>Catalogue des matières</h2>
              <div className="relative">
                <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" style={{ color: dc.muted }} />
                <input aria-label="Rechercher dans le catalogue" placeholder="Matière, parcours ou chapitre…" value={search} onChange={event => setSearch(event.target.value)} className={cx("w-full pl-9", inputClass)} />
              </div>
              <select aria-label="Filtrer par parcours" value={groupFilter} onChange={event => {
                setGroupFilter(event.target.value);
                setSelected(null);
              }} className={cx("w-full", inputClass)}>
                <option value="">Tous les parcours</option>
                {sortedGroups.map(([group]) => <option key={group} value={group}>{group}</option>)}
              </select>
              <div className="flex items-center justify-between gap-2 text-xs" style={{ color: dc.muted }}>
                <span role="status">{visibleGroups.reduce((sum, { items }) => sum + items.length, 0)} matière(s) affichée(s)</span>
                {(search || groupFilter) && <button type="button" className="font-semibold underline underline-offset-2" onClick={() => { setSearch(""); setGroupFilter(""); setSelected(null); }}>Réinitialiser</button>}
              </div>
            </div>
            <div className="max-h-96 overflow-y-auto p-2 xl:max-h-[60vh]">
              {visibleGroups.length === 0 && <p className="px-3 py-4 text-sm" style={{ color: dc.muted }}>Aucune matière trouvée.</p>}
              {visibleGroups.map(({ group, items }) => (
                <div key={group} className="mb-2 last:mb-0">
                  <h3 className={cx("rounded-md px-3 py-2 text-xs font-semibold", isDark ? "bg-slate-900/65" : "bg-slate-100")} style={{ color: dc.muted }}>{group}</h3>
                  <ul className="py-1">
                    {items.map(subject => (
                      <li key={subject.id}>
                        <button type="button" aria-current={selected?.id === subject.id || undefined} aria-controls="selected-subject-chapters" onClick={() => selectSubject(subject)} className={cx(
                          "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-indigo-500",
                          selected?.id === subject.id ? isDark ? "bg-indigo-950 ring-1 ring-inset ring-indigo-500" : "bg-indigo-50 ring-1 ring-inset ring-indigo-300" : isDark ? "hover:bg-slate-700" : "hover:bg-slate-50",
                        )}>
                          <span className="size-2 shrink-0 rounded-full" style={{ background: subject.color }} />
                          <span className="min-w-0 flex-1 break-words text-sm font-medium" style={{ color: dc.text }}>{subject.name}</span>
                          {!subject.active && <Badge color="gray">Inactive</Badge>}
                          <span className="shrink-0 text-xs" style={{ color: dc.muted }}>{subject.chapterCount} chap.</span>
                          <ChevronRight size={15} aria-hidden="true" className="shrink-0" style={{ color: dc.muted }} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>

          <section ref={detailsRef} id="selected-subject-chapters" className="min-w-0 scroll-mt-20 xl:sticky xl:top-20">
            <Card isDark={isDark} className="p-4 sm:p-6">
              {selectedDetails ?? (
                <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center" style={{ color: dc.muted }}>
                  <BookOpen size={26} aria-hidden="true" />
                  <p className="text-sm">Sélectionnez une matière pour consulter ses chapitres.</p>
                </div>
              )}
            </Card>
          </section>
        </div>
      )}
      </fieldset>
    </div>
  );
}
