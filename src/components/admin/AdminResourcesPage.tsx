"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Download, FileText, Pencil, Plus, Search, Sparkles, Trash2, Upload } from "lucide-react";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Badge, Btn, Card } from "@/components/ui";
import { cx, domainColors } from "@/lib/utils";
import { MAX_RESOURCE_BYTES, RESOURCE_LABELS, UPLOAD_TYPES, type ResourceItem } from "@/lib/resourceTypes";
import { QUIZ_AUDIENCES, quizAudienceCatalogue, quizAudienceLabel } from "@/lib/quizzes/audiences";

type Subject = { id: number; slug: string; nom: string; active: boolean; chapters: { id: number; nom: string }[] };

const subjectGroups = new Map<string, string>();
for (const audience of QUIZ_AUDIENCES) {
  const label = quizAudienceLabel(audience.key);
  for (const subject of quizAudienceCatalogue(audience.key)?.subjects ?? []) {
    subjectGroups.set(subject.id, audience.profile === "ingenieur" ? `Cycle ingénieur · ${label}` : label);
  }
}

export default function AdminResourcesPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filter, setFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ResourceItem | null>(null);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [type, setType] = useState("COURS");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLHeadingElement>(null);
  const field = cx("mt-1 w-full rounded-lg border p-2 text-sm", isDark ? "border-slate-600 bg-slate-900" : "border-slate-200 bg-white");
  const chapters = subjects.find(subject => String(subject.id) === subjectId)?.chapters ?? [];
  const publicationGroups = new Map<string, Subject[]>();
  for (const subject of subjects.filter(item => editing || item.active)) {
    const label = subjectGroups.get(subject.slug) ?? "Matières hors parcours";
    const group = publicationGroups.get(label) ?? [];
    group.push(subject);
    publicationGroups.set(label, group);
  }

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/resources", { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Impossible de charger les ressources.");
        const data = await response.json();
        if (!controller.signal.aborted) {
          setResources(data.resources);
          setSubjects(data.subjects);
        }
      })
      .catch(() => { if (!controller.signal.aborted) setError("Impossible de charger les ressources."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (formOpen) editorRef.current?.focus();
  }, [formOpen, editing]);

  function openEditor(resource: ResourceItem | null) {
    setEditing(resource);
    setTitle(resource?.titre ?? "");
    setSummary(resource?.resume ?? "");
    setSubjectId(resource?.subjectId?.toString() ?? "");
    setChapterId(resource?.chapterId?.toString() ?? "");
    setType(resource?.type ?? "COURS");
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
    setError("");
    setNotice("");
    setFormOpen(true);
  }

  function chooseFile(selected: File | null) {
    setError("");
    setFile(null);
    if (!selected) return;
    if (!/\.(pdf|docx?)$/i.test(selected.name) || selected.size === 0 || selected.size > MAX_RESOURCE_BYTES) {
      setError("Choisissez un PDF ou un document Word de 10 Mo maximum.");
      return;
    }
    setFile(selected);
  }

  async function mutate(url: string, options: RequestInit, success: string, update: (data: { resource: ResourceItem; resume: string }) => void) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(url, options);
      const data = response.status === 204 ? null : await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Impossible de traiter la demande.");
      update(data);
      setNotice(success);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de traiter la demande.");
    } finally {
      setBusy(false);
    }
  }

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editing) {
      void mutate(`/api/admin/resources/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titre: title, resume: summary, type, subjectId: Number(subjectId) || null, chapterId: Number(chapterId) || null }),
      }, "Ressource mise à jour.", ({ resource }) => {
        setResources(current => current.map(item => item.id === resource.id ? resource : item));
        setFormOpen(false);
      });
      return;
    }
    if (!file || !subjectId) return;
    const body = new FormData();
    body.set("file", file);
    body.set("subjectId", subjectId);
    body.set("chapterId", chapterId);
    body.set("type", type);
    void mutate("/api/admin/resources", { method: "POST", body }, "Ressource publiée.", ({ resource }) => {
      setResources(current => [resource, ...current]);
      setFilter("");
      setSubjectFilter("");
      setSearch("");
      setFormOpen(false);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    });
  }

  function remove(id: number) {
    setDeleteId(null);
    void mutate(`/api/admin/resources/${id}`, { method: "DELETE" }, "Ressource supprimée.", () => {
      setResources(current => current.filter(resource => resource.id !== id));
    });
  }

  function summarize(id: number) {
    void mutate(`/api/admin/resources/${id}`, { method: "POST" }, "Résumé enregistré.", ({ resume }) => {
      setResources(current => current.map(resource => resource.id === id ? { ...resource, resume } : resource));
    });
  }

  const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const query = normalize(search.trim());
  const visible = resources.filter(resource =>
    (!filter || resource.type === filter) &&
    (!subjectFilter || String(resource.subjectId ?? "") === subjectFilter) &&
    normalize([resource.titre, resource.sujet, resource.chapitre].join(" ")).includes(query)
  );
  const listedSubjects = [...new Map(resources.flatMap(resource =>
    resource.subjectId !== null && resource.sujet ? [[resource.subjectId, resource.sujet] as const] : []
  ))].sort(([, a], [, b]) => a.localeCompare(b, "fr"));
  const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
  return (
    <div className="mx-auto max-w-5xl space-y-5" style={{ color: dc.text }}>
      {deleteId !== null && <ConfirmModal isDark={isDark} title="Supprimer cette ressource ?" message="Le document sera retiré de la bibliothèque étudiante." onConfirm={() => remove(deleteId)} onCancel={() => setDeleteId(null)} />}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Ressources pédagogiques</h1>
          <p className="mt-1 text-sm" style={{ color: dc.muted }}>{resources.length} document(s) dans le catalogue</p>
        </div>
        <Btn disabled={busy || loading} onClick={() => openEditor(null)}><Plus size={17} /> Importer un document</Btn>
      </header>
      {error && <p role="alert" className={isDark ? "text-red-300" : "text-red-700"}>{error}</p>}
      {notice && <p role="status" className={isDark ? "text-emerald-300" : "text-emerald-700"}>{notice}</p>}
      {busy && <p role="status" className="text-sm" style={{ color: dc.muted }}>Traitement en cours…</p>}
      {formOpen && <Card isDark={isDark} className="p-5">
        <h2 ref={editorRef} tabIndex={-1} className="font-semibold">{editing ? "Modifier le document" : "Importer un document"}</h2>
        <form className="mt-4" onSubmit={upload}>
          <fieldset disabled={busy || loading} className="space-y-4">
            {editing && <label className="block text-sm font-medium">Titre
              <input className={field} required maxLength={240} value={title} onChange={event => setTitle(event.target.value)} />
            </label>}
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-sm font-medium">Matière
                <select className={field} required={!editing} value={subjectId} onChange={event => { setSubjectId(event.target.value); setChapterId(""); }}>
                  <option value="">{editing ? "Ressource générale" : "Sélectionner une matière"}</option>
                  {[...publicationGroups].sort(([a], [b]) => a.localeCompare(b, "fr")).map(([label, items]) => (
                    <optgroup key={label} label={label}>
                      {items.map(subject => <option key={subject.id} value={subject.id}>{subject.nom}</option>)}
                    </optgroup>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium">Chapitre
                <select className={field} value={chapterId} disabled={!chapters.length} onChange={event => setChapterId(event.target.value)}>
                  <option value="">Toute la matière</option>
                  {chapters.map(chapter => <option key={chapter.id} value={chapter.id}>{chapter.nom}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium">Type
                <select className={field} value={type} onChange={event => setType(event.target.value)}>
                  {(editing ? Object.keys(RESOURCE_LABELS) as (keyof typeof RESOURCE_LABELS)[] : UPLOAD_TYPES).map(item => <option key={item} value={item}>{RESOURCE_LABELS[item]}</option>)}
                </select>
              </label>
            </div>
            {editing ? <label className="block text-sm font-medium">Résumé <span className="font-normal" style={{ color: dc.muted }}>(facultatif)</span>
              <textarea className={field} rows={5} maxLength={12000} value={summary} onChange={event => setSummary(event.target.value)} />
            </label> : <div
              onDragOver={event => { event.preventDefault(); if (!busy && !loading) setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={event => { event.preventDefault(); setDragging(false); if (!busy && !loading) chooseFile(event.dataTransfer.files[0] ?? null); }}
              className={cx("rounded-xl border border-dashed p-5 text-center", dragging ? "border-indigo-500" : isDark ? "border-slate-600" : "border-slate-300")}
            >
              <input ref={fileRef} type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={event => chooseFile(event.target.files?.[0] ?? null)} />
              <Btn variant="secondary" size="sm" onClick={() => fileRef.current?.click()}><Upload size={16} /> Choisir un fichier</Btn>
              <p className="mt-2 break-all text-xs" style={{ color: dc.muted }}>{file?.name || "Ou déposez un PDF, DOC ou DOCX ici · 10 Mo maximum"}</p>
            </div>}
            <div className="flex flex-wrap gap-2">
              <Btn type="submit" disabled={editing ? !title.trim() : !file || !subjectId}>{editing ? "Enregistrer" : "Publier le document"}</Btn>
              <Btn variant="secondary" onClick={() => setFormOpen(false)}>Annuler</Btn>
            </div>
          </fieldset>
        </form>
      </Card>}

      <Card isDark={isDark} className="p-4">
        <h2 className="font-semibold">Catalogue <span className="text-sm font-normal" style={{ color: dc.muted }}>({visible.length})</span></h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
          <div className="relative">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5" style={{ color: dc.muted }} />
            <input aria-label="Rechercher un document" placeholder="Rechercher un document…" value={search} onChange={event => setSearch(event.target.value)} className={cx(field, "pl-9")} />
          </div>
          <select aria-label="Filtrer par matière" value={subjectFilter} onChange={event => setSubjectFilter(event.target.value)} className={field}>
            <option value="">Toutes les matières</option>
            {listedSubjects.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <select aria-label="Filtrer par type" value={filter} onChange={event => setFilter(event.target.value)} className={field}>
            <option value="">Tous les types</option>
            {Object.entries(RESOURCE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
      </Card>
      {loading && <p role="status">Chargement des ressources…</p>}
      {!loading && !visible.length && <p className="text-sm" style={{ color: dc.muted }}>Aucun document pour cette sélection.</p>}
      {visible.map(resource => (
        <Card key={resource.id} isDark={isDark} className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <FileText size={20} className="shrink-0 text-indigo-500" />
            <div className="min-w-0 flex-1">
              <h3 className="break-words text-sm font-semibold">{resource.titre}</h3>
              <p className="mt-1 text-xs" style={{ color: dc.muted }}>
                {[resource.sujet, resource.chapitre, date.format(new Date(resource.createdAt)), resource.taille === null ? null : `${Math.ceil(resource.taille / 1024)} Ko`].filter(Boolean).join(" · ")}
              </p>
            </div>
            <Badge>{RESOURCE_LABELS[resource.type]}</Badge>
            <a href={`/api/resources/${resource.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-500"><Download size={15} /> Ouvrir</a>
            <Btn variant="secondary" size="sm" disabled={busy} onClick={() => openEditor(resource)}><Pencil size={14} /> Modifier</Btn>
            {!resource.resume && resource.mimeType === "application/pdf" && <Btn variant="secondary" size="sm" disabled={busy} onClick={() => summarize(resource.id)}><Sparkles size={14} /> Résumé IA</Btn>}
            <button type="button" disabled={busy} aria-label={`Supprimer ${resource.titre}`} onClick={() => setDeleteId(resource.id)} className="rounded-lg p-2 text-red-500 hover:bg-red-500/10 disabled:opacity-50"><Trash2 size={16} /></button>
          </div>
          {resource.resume && <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-semibold">Résumé</summary>
            <p className="mt-2 whitespace-pre-wrap" style={{ color: dc.muted }}>{resource.resume}</p>
          </details>}
        </Card>
      ))}
    </div>
  );
}
