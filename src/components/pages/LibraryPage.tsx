"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Download, ExternalLink, Search, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { BAC_CURRICULUM_SOURCES, bacSubjects } from "@/lib/bacCurriculum";
import { ENGINEERING_CURRICULUM_NOTE, ENGINEERING_CURRICULUM_SOURCES } from "@/lib/engineeringCurriculum";
import { COURSES } from "@/lib/courses";
import { engineeringRevisionResources, firstYearRevisionResources, MIT_OCW_TERMS } from "@/lib/engineeringRevisionResources";
import { firstYearPractice } from "@/lib/firstYearPractice";
import { firstYearChapterExercises } from "@/lib/firstYearChapterExercises";
import { REVISION_PDF_LABELS, REVISION_PDF_TYPES, revisionPdfUrl } from "@/lib/revisionPdfLinks";
import { courseDocumentKey, generatedDocumentKey, revisionResourceKey } from "@/lib/revisionDocuments";
import { chaptersForProfile, studyLevelLabel, subjectsForProfile, type StudyLevel } from "@/lib/studyProfiles";
import { useSession } from "@/lib/useSession";
import { useStudentProgress } from "@/lib/useStudentProgress";
import { useStudentDashboard } from "@/lib/useStudentDashboard";
import { saveProgress } from "@/lib/saveProgress";
import { RESOURCE_LABELS, type ResourceItem } from "@/lib/resourceTypes";
import { cx, domainColors } from "@/lib/utils";
import { Card, ProgressBar, StatusBadge } from "@/components/ui";

function PdfActions({ url, title }: { url: string; title: string }) {
  return <div className="flex flex-wrap gap-3 text-sm font-semibold text-indigo-500">
    <a href={url} target="_blank" rel="noreferrer" aria-label={`Ouvrir le PDF : ${title}`}>Ouvrir le PDF</a>
    <a href={url} download aria-label={`Télécharger ${title}`} className="inline-flex items-center gap-1">
      <Download size={15} aria-hidden="true" /> Télécharger
    </a>
  </div>;
}

type DeletionTarget = { title: string } & ({ uploadedId: number } | { revisionKey: string });

export default function LibraryPage({ isDark }: { isDark: boolean }) {
  const { user } = useSession();
  const progress = useStudentProgress();
  const dashboard = useStudentDashboard();
  if (!user) return <p role="status">Chargement...</p>;
  return <RevisionLibrary isDark={isDark} profile={user} accountId={user.id} progress={progress} activity={dashboard} />;
}

export function RevisionLibrary({ isDark, profile: user, accountId, progress, activity, audience }: {
  isDark: boolean;
  profile: StudyLevel;
  accountId?: number;
  progress?: ReturnType<typeof useStudentProgress>;
  activity?: ReturnType<typeof useStudentDashboard>;
  audience?: string;
}) {
  const profileArgs = [user.studyProfile ?? null, user.studyYear, user.bacTrack, user.specialty] as const;
  const subjects = progress?.subjects ?? subjectsForProfile(...profileArgs);
  const chapters = progress?.chapters ?? chaptersForProfile(...profileArgs);
  const progressLoading = progress?.loading;
  const progressError = progress?.error;
  const dashboard = activity?.data;
  const dashboardError = activity?.error;
  const resourceUrl = audience ? `/api/resources?audience=${encodeURIComponent(audience)}` : "/api/resources";
  const pdfUrl = (subject: string, type: Parameters<typeof revisionPdfUrl>[1], chapter?: string) => revisionPdfUrl(subject, type, chapter, audience);
  const [saving, setSaving] = useState(false);
  const [activityMessage, setActivityMessage] = useState("");
  const [documents, setDocuments] = useState<ResourceItem[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [documentsError, setDocumentsError] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<DeletionTarget | null>(null);
  const [deletingDocument, setDeletingDocument] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleteNotice, setDeleteNotice] = useState("");
  const deletedDocumentIds = useRef(new Set<number>());
  const removedLocally = useRef(new Set<string>());
  const [removedRevisionKeys, setRemovedRevisionKeys] = useState<Set<string> | null>(null);
  useEffect(() => {
    if (!accountId && !audience) return;
    const controller = new AbortController();
    let refreshing = false;
    setDocuments([]);
    setDocumentsError(false);
    setDocumentsLoading(true);
    const refreshDocuments = () => {
      if (refreshing || document.hidden) return;
      refreshing = true;
      void fetch(resourceUrl, { cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setDocuments((data.resources as ResourceItem[]).filter(resource => !deletedDocumentIds.current.has(resource.id)));
          setRemovedRevisionKeys(new Set([...(data.removedRevisionKeys ?? []), ...removedLocally.current]));
          setDocumentsError(false);
        }
      })
      .catch(() => { if (!controller.signal.aborted) setDocumentsError(true); })
      .finally(() => {
        refreshing = false;
        if (!controller.signal.aborted) setDocumentsLoading(false);
      });
    };
    refreshDocuments();
    const interval = window.setInterval(refreshDocuments, 15_000);
    document.addEventListener("visibilitychange", refreshDocuments);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshDocuments);
    };
  }, [accountId, audience, resourceUrl, user.studyProfile, user.studyYear, user.bacTrack, user.specialty]);
  const dc = domainColors(isDark);
  const courses = removedRevisionKeys ? COURSES.filter(c => !removedRevisionKeys.has(courseDocumentKey(c.id)) && subjects.some(s => s.id === c.subjectId)) : [];
  const [subjectId, setSubjectId] = useState("all");
  const [courseId, setCourseId] = useState("");
  const [chapter, setChapter] = useState("");
  const [type, setType] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("course");
    const course = COURSES.find(course => (requested ? course.id === requested : course.subjectId === params.get("subject") && course.chapter === params.get("chapter")) && subjects.some(subject => subject.id === course.subjectId));
    const subject = course?.subjectId ?? params.get("subject");
    if (subject) setSubjectId(subject);
    setCourseId(course?.id ?? "");
    setChapter(course?.chapter ?? params.get("chapter") ?? "");
  }, [accountId, user.studyProfile, user.studyYear, user.bacTrack, user.specialty]);
  const [search, setSearch] = useState("");
  const subjectOptions = new Map(subjects.map(subject => [subject.id, subject.name]));
  const libraryDocuments = user?.studyProfile === "ingenieur"
    ? documents.filter(document => document.slug && subjectOptions.has(document.slug))
    : documents;
  for (const document of libraryDocuments) {
    if (document.slug && document.sujet && !subjectOptions.has(document.slug)) subjectOptions.set(document.slug, document.sujet);
  }
  const activeSubjectId = subjectOptions.has(subjectId) ? subjectId : "all";
  const activeSubject = subjects.find(subject => subject.id === activeSubjectId);
  const activeChapters = chapters[activeSubjectId] ?? [];
  const chapterOptions = new Set(activeChapters.map(item => item.name));
  for (const document of libraryDocuments) {
    if (document.slug === activeSubjectId && document.chapitre) chapterOptions.add(document.chapitre);
  }
  const activeChapter = chapterOptions.has(chapter) ? chapter : "";
  const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const query = normalize(search.trim());
  const visible = courses.filter(c =>
    (!type || type === "COURS") &&
    (activeSubjectId === "all" || c.subjectId === activeSubjectId) &&
    (!activeChapter || c.chapter === activeChapter) &&
    normalize(`${c.title} ${c.chapter} ${subjectOptions.get(c.subjectId) ?? ""}`).includes(query));
  const selected = visible.find(c => c.id === courseId) ?? visible[0];
  const firstYear = user?.studyProfile === "ingenieur" && user.studyYear === 1;
  const courseExercise = firstYear && selected ? firstYearChapterExercises[selected.chapter] : undefined;
  const visibleDocuments = libraryDocuments.filter(document =>
    (activeSubjectId === "all" || document.slug === activeSubjectId) &&
    (!activeChapter || document.chapitre === activeChapter || !document.chapitre) &&
    (!type || document.type === type) &&
    normalize([document.titre, document.sujet, document.chapitre].join(" ")).includes(query)
  );
  const revisionResources = user?.studyYear === 1 ? [...firstYearRevisionResources, ...firstYearPractice] : engineeringRevisionResources;
  const publishedResources = removedRevisionKeys ? revisionResources.filter(resource =>
    user?.studyProfile === "ingenieur" &&
    !removedRevisionKeys.has(revisionResourceKey(resource)) &&
    subjectOptions.has(resource.subjectId) &&
    (activeSubjectId === "all" || resource.subjectId === activeSubjectId) &&
    (!type || type === resource.type) &&
    normalize([resource.title, resource.source, subjectOptions.get(resource.subjectId)].join(" ")).includes(query)
  ) : [];
  const chapterCourse = courses.find(course => course.subjectId === activeSubjectId && course.chapter === activeChapter);
  const chapterPdfKey = (type: Parameters<typeof revisionPdfUrl>[1]) => type === "COURS" && chapterCourse
    ? courseDocumentKey(chapterCourse.id) : generatedDocumentKey(activeSubjectId, type, activeChapter);
  const chapterPdfs = removedRevisionKeys && user?.studyProfile === "ingenieur" && user.studyYear === 1 && activeSubject && activeChapter
    ? REVISION_PDF_TYPES.filter(item => (!type || type === item) &&
        (item !== "COURS" || Boolean(chapterCourse)) && !removedRevisionKeys.has(chapterPdfKey(item)) &&
        normalize(`${REVISION_PDF_LABELS[item]} ${activeSubject.name} ${activeChapter}`).includes(query))
    : [];
  const courseAlreadyCounted = visible.some(course => course.subjectId === activeSubjectId && course.chapter === activeChapter);
  const supportCount = visible.length + visibleDocuments.length + publishedResources.length +
    chapterPdfs.filter(item => item !== "COURS" || !courseAlreadyCounted).length;
  async function completeCourse() {
    if (audience || !selected || saving) return;
    setSaving(true); setActivityMessage("");
    try {
      const result = await saveProgress({ type: "course", courseId: selected.id });
      setActivityMessage(result.alreadyCompleted ? "Cette fiche est déjà enregistrée comme révisée." : `Révision enregistrée : +${result.points ?? 0} XP.`);
    } catch (error) { setActivityMessage(error instanceof Error ? error.message : "Enregistrement impossible."); }
    finally { setSaving(false); }
  }
  async function deleteDocument() {
    if (!audience || !documentToDelete || deletingDocument) return;
    const target = documentToDelete;
    setDeletingDocument(true);
    setDeleteError("");
    try {
      const endpoint = "uploadedId" in target ? `/api/admin/resources/${target.uploadedId}`
        : `/api/admin/revision-documents?key=${encodeURIComponent(target.revisionKey)}`;
      const response = await fetch(endpoint, { method: "DELETE" });
      if (!response.ok && !(response.status === 404 && "uploadedId" in target)) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || "Impossible de supprimer ce document.");
      }
      if ("uploadedId" in target) {
        deletedDocumentIds.current.add(target.uploadedId);
        setDocuments(current => current.filter(document => document.id !== target.uploadedId));
      } else {
        removedLocally.current.add(target.revisionKey);
        setRemovedRevisionKeys(current => new Set([...(current ?? []), target.revisionKey]));
      }
      setDocumentToDelete(null);
      setDeleteNotice(`« ${target.title} » a été retiré de la bibliothèque.`);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Impossible de supprimer ce document.");
    } finally {
      setDeletingDocument(false);
    }
  }
  function deleteAction(target: DeletionTarget) {
    return audience && <button type="button" aria-label={`Supprimer ${target.title}`} disabled={deletingDocument}
      onClick={() => { setDeleteError(""); setDeleteNotice(""); setDocumentToDelete(target); }}
      className={cx("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:opacity-60", isDark ? "text-red-300 hover:bg-red-950/50" : "text-red-700 hover:bg-red-50")}>
      <Trash2 size={16} aria-hidden="true" /> Supprimer
    </button>;
  }
  return <div className="max-w-6xl mx-auto space-y-5" style={{ color: dc.text }}>
    {audience && documentToDelete && <ConfirmModal isDark={isDark} title="Supprimer ce document ?"
      message={`« ${documentToDelete.title} » sera retiré de tous les parcours où ce document est disponible.`}
      confirmLabel="Supprimer" busy={deletingDocument} error={deleteError}
      onConfirm={() => void deleteDocument()} onCancel={() => setDocumentToDelete(null)} />}
    <div><p className="text-sm font-semibold text-indigo-500">{studyLevelLabel(user)}</p>
      <h1 className="text-2xl font-bold mt-1">Espace de révision</h1>
      <p className="text-sm mt-1" style={{ color: dc.muted }}>{audience ? "Consultez les supports disponibles pour ce parcours étudiant." : "Retrouvez vos matières, votre progression et vos supports de révision."}</p>
      {user.studyProfile === "bac" && <p className="text-xs mt-2" style={{ color: dc.muted }}>{subjects.length} matières · {courses.length} fiches de révision. Les fiches synthétiques complètent le cours de votre enseignant et les manuels ; les options dépendent de votre inscription.</p>}
      {user.studyProfile === "ingenieur" && (user.studyYear === 2 || user.studyYear === 3) && <p className="text-xs mt-2" style={{ color: dc.muted }}>{subjects.length} matières · {courses.length} fiches avec applications. {ENGINEERING_CURRICULUM_NOTE}</p>}
    </div>
    <Card isDark={isDark} className="grid gap-3 p-4 sm:grid-cols-3">
      <label className="grid gap-1 text-sm font-semibold">Matière
        <select value={activeSubjectId} onChange={event => { setSubjectId(event.target.value); setCourseId(""); setChapter(""); setActivityMessage(""); }} className={cx("min-w-0 rounded-lg border p-2 font-normal", isDark ? "border-slate-600 bg-slate-900" : "border-slate-200 bg-white")}>
          <option value="all">Toutes les matières</option>
          {[...subjectOptions].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-semibold">Chapitre
        <select value={activeChapter} disabled={!chapterOptions.size} onChange={event => { setChapter(event.target.value); setCourseId(""); setActivityMessage(""); }} className={cx("min-w-0 rounded-lg border p-2 font-normal disabled:opacity-60", isDark ? "border-slate-600 bg-slate-900" : "border-slate-200 bg-white")}>
          <option value="">Tous les chapitres</option>
          {[...chapterOptions].map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-semibold">Type de support
        <select value={type} onChange={event => { setType(event.target.value); setActivityMessage(""); }} className={cx("min-w-0 rounded-lg border p-2 font-normal", isDark ? "border-slate-600 bg-slate-900" : "border-slate-200 bg-white")}>
          <option value="">Tous les supports</option>
          {Object.entries(RESOURCE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
    </Card>
    {progressError && <p role="alert" className="text-sm text-red-500">{progressError}</p>}
    {activeSubject && (
      <Card isDark={isDark} className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">{activeSubject.name}</h2>
          {!audience && !progressLoading && !progressError && <span className="text-sm">{activeSubject.progress} % de progression</span>}
        </div>
        {!audience && !progressLoading && !progressError && <ProgressBar value={activeSubject.progress} color={activeSubject.color} size="sm" />}
        {!!activeChapters.length && <details open={Boolean(activeChapter)}>
          <summary className="cursor-pointer text-sm font-semibold">{audience ? "Chapitres de la matière" : "Progression par chapitre"}</summary>
          <ul className="mt-2 divide-y divide-slate-500/20">
            {activeChapters.filter(item => !activeChapter || item.name === activeChapter).map(item => (
              <li key={item.name} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                <button type="button" className="grow text-left font-medium hover:underline" onClick={() => { setChapter(item.name); setActivityMessage(""); }}>{item.name}</button>
                {!audience && !progressLoading && !progressError && <><StatusBadge status={item.status} /><span>{item.progress} % · {item.sessions} séance(s)</span></>}
                {!audience && <Link className="font-semibold text-indigo-500" href={`/quiz?subject=${encodeURIComponent(activeSubject.id)}&chapter=${encodeURIComponent(item.name)}`}>Faire le quiz</Link>}
              </li>
            ))}
          </ul>
        </details>}
      </Card>
    )}
    <label className={cx("flex items-center gap-2 rounded-xl border px-4 py-3", isDark ? "border-slate-700" : "border-slate-200")}>
      <Search size={18} aria-hidden="true" /><input value={search} onChange={event => { setSearch(event.target.value); setActivityMessage(""); }} aria-label="Rechercher un support, une matière ou un chapitre" placeholder="Rechercher un support, une matière ou un chapitre…" className="w-full bg-transparent outline-none text-sm" />
    </label>
    {chapterPdfs.length > 0 && activeSubject && (
      <Card isDark={isDark} className="space-y-3 p-4">
        <div>
          <h2 className="font-bold">PDF du chapitre</h2>
          <p className="text-sm" style={{ color: dc.muted }}>{activeSubject.name} · {activeChapter}</p>
        </div>
        <ul className="divide-y divide-slate-500/20">
          {chapterPdfs.map(item => <li key={item} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <span className="text-sm font-semibold">{REVISION_PDF_LABELS[item]}</span>
            <div className="flex flex-wrap items-center gap-3">
              <PdfActions url={pdfUrl(activeSubject.id, item, activeChapter)} title={`${REVISION_PDF_LABELS[item]} · ${activeChapter}`} />
              {deleteAction({ title: `${REVISION_PDF_LABELS[item]} · ${activeChapter}`, revisionKey: chapterPdfKey(item) })}
            </div>
          </li>)}
        </ul>
      </Card>
    )}
    {documentsLoading && <p role="status" className="text-sm" style={{ color: dc.muted }}>Chargement des documents…</p>}
    {documentsError && <p role="alert" className="text-sm text-red-500">Impossible de charger les documents pédagogiques.</p>}
    {deleteNotice && <p role="status" className="text-sm font-medium" style={{ color: dc.muted }}>{deleteNotice}</p>}
    {publishedResources.length > 0 && (
      <Card isDark={isDark} className="space-y-4 p-4">
        <h2 className="font-bold">Supports de révision</h2>
        {activeChapter && <p className="text-xs" style={{ color: dc.muted }}>Ces supports complètent l’ensemble de la matière.</p>}
        {subjects.map(subject => {
          const resources = publishedResources.filter(resource => resource.subjectId === subject.id);
          if (!resources.length) return null;
          return <section key={subject.id}>
            <h3 className="text-sm font-semibold" style={{ color: subject.color }}>{subject.name}</h3>
            <ul className="mt-1 divide-y divide-slate-500/20">
              {resources.map(resource => {
                const format = REVISION_PDF_TYPES.find(item => item === resource.type);
                const pdf = resource.pdf ? (audience ? `${resource.pdf}?audience=${encodeURIComponent(audience)}` : resource.pdf)
                  : resource.content && format ? pdfUrl(resource.subjectId, format) : undefined;
                return <li key={resource.sourceUrl ?? resource.title} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-sm font-semibold">{resource.title}</p>
                    <p className="text-xs" style={{ color: dc.muted }}>
                      {RESOURCE_LABELS[resource.type]} · {resource.language} ·{" "}
                      {resource.sourceUrl ? <a href={resource.sourceUrl} target="_blank" rel="noreferrer" className="underline">{resource.source}</a> : resource.source}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                  {pdf ? <PdfActions url={pdf} title={resource.title} /> : resource.sourceUrl && <a href={resource.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-500">
                    <ExternalLink size={15} aria-hidden="true" /> {resource.type === "VIDEO" ? "Voir la vidéo" : resource.type === "LIEN" ? "Ouvrir le site" : "Ouvrir le PDF source"}
                  </a>}
                  {deleteAction({ title: resource.title, revisionKey: revisionResourceKey(resource) })}
                  </div>
                </li>
              })}
            </ul>
          </section>;
        })}
        {publishedResources.some(resource => resource.pdf) && <p className="text-xs" style={{ color: dc.muted }}>
          PDF du MIT OpenCourseWare · <a href={MIT_OCW_TERMS} className="underline" target="_blank" rel="noreferrer">Licence et attribution</a>
        </p>}
      </Card>
    )}
    {visibleDocuments.length > 0 && (
      <Card isDark={isDark} className="space-y-3 p-4">
        <h2 className="font-bold">Documents pédagogiques</h2>
        <ul className="divide-y divide-slate-500/20">
          {visibleDocuments.map(document => (
            <li key={document.id} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold">{document.titre}</p>
                  <p className="text-xs" style={{ color: dc.muted }}>{[RESOURCE_LABELS[document.type], document.sujet, document.chapitre].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a href={`/api/resources/${document.id}`} className="text-sm font-semibold text-indigo-500">Ouvrir le document</a>
                  {deleteAction({ title: document.titre, uploadedId: document.id })}
                </div>
              </div>
              {document.resume && <details className="mt-2 text-sm">
                <summary className="cursor-pointer font-medium">Résumé</summary>
                <p className="mt-2 whitespace-pre-wrap" style={{ color: dc.muted }}>{document.resume}</p>
              </details>}
            </li>
          ))}
        </ul>
      </Card>
    )}
    {!documentsLoading && <p role="status" className="text-sm" style={{ color: dc.muted }}>
      {supportCount > 0 ? `${supportCount} support(s) pour cette sélection` : documentsError ? "Aucune fiche pour cette sélection." : "Aucun support pour cette sélection."}
    </p>}
    {selected && <div className="grid lg:grid-cols-3 gap-5">
      <div className="space-y-4 lg:max-h-[75vh] lg:overflow-y-auto lg:pr-2">
        {subjects.filter(s => visible.some(c => c.subjectId === s.id)).map(subject => <Card key={subject.id} isDark={isDark} className="p-4 space-y-3">
          {user.studyProfile === "bac" && <p className="text-xs" style={{ color: dc.muted }}>{bacSubjects(user.bacTrack).find(s => s.id === subject.id)?.group} · {subject.chapters} chapitres</p>}
          <h2 className="font-bold" style={{ color: subject.color }}>{subject.name}</h2>
          {visible.filter(c => c.subjectId === subject.id).map(course => <button key={course.id} onClick={() => { setCourseId(course.id); setActivityMessage(""); }}
            className={cx("w-full rounded-xl p-3 text-left border", selected?.id === course.id ? "border-indigo-500" : isDark ? "border-slate-700" : "border-slate-100")}>
            <span className="text-xs block mb-1" style={{ color: dc.muted }}>{course.chapter}</span>
            <span className="text-sm font-semibold flex items-center gap-2"><BookOpen size={16} />{course.title}</span>
          </button>)}
        </Card>)}
      </div>
      <Card isDark={isDark} className="lg:col-span-2 self-start p-6 space-y-6">
          <header className="space-y-3 border-b border-slate-500/20 pb-4">
            <p className="text-sm font-semibold text-indigo-500">{subjects.find(s => s.id === selected.subjectId)?.name}</p>
            <h2 className="text-xl font-bold" dir="auto">{selected.title}</h2>
            <div className="flex flex-wrap items-center gap-3">
              {firstYear && <PdfActions url={pdfUrl(selected.subjectId, "COURS", selected.chapter)} title={selected.title} />}
              {deleteAction({ title: selected.title, revisionKey: courseDocumentKey(selected.id) })}
            </div>
          </header>
          {selected.sections.map(section => <section key={section.title}><h3 className="font-bold mb-2">{section.title}</h3><p dir="auto" className="text-sm leading-7" style={{ color: dc.muted }}>{section.text}</p></section>)}
          {courseExercise && <section className="rounded-xl border border-slate-500/20 p-4">
            <h3 className="font-bold">Exercice d’application</h3>
            <p className="mt-2 text-sm leading-7" style={{ color: dc.muted }}>{courseExercise.task}</p>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-semibold text-indigo-500">Voir le corrigé</summary>
              <p className="mt-2 leading-7" style={{ color: dc.muted }}>{courseExercise.answer}</p>
            </details>
          </section>}
          {!audience && <footer className="space-y-3 border-t border-slate-500/20 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/quiz?subject=${encodeURIComponent(selected.subjectId)}&chapter=${encodeURIComponent(selected.chapter)}`} className="inline-flex rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Quiz du chapitre{firstYear ? " · 10 questions" : ""}</Link>
              <button type="button" onClick={completeCourse} disabled={saving || !dashboard || dashboard.completedCourses.includes(selected.id)} className="rounded-xl border border-slate-500/30 px-4 py-3 text-sm font-semibold disabled:opacity-60">{dashboard?.completedCourses.includes(selected.id) ? "Fiche révisée ✓" : saving ? "Enregistrement…" : "Marquer comme révisée (+5 XP)"}</button>
            </div>
            {activityMessage && <p role="status" className="text-sm">{activityMessage}</p>}
            {dashboardError && <p role="alert" className="text-sm text-red-500">{dashboardError}</p>}
          </footer>}
      </Card>
    </div>}
    {user.studyProfile === "bac" && <p className="text-xs leading-6" style={{ color: dc.muted }}>Références pour l’organisation des matières : {BAC_CURRICULUM_SOURCES.map((source, index) => <span key={source.url}>{index > 0 && " · "}<a href={source.url} target="_blank" rel="noreferrer" className="underline">{source.name}</a></span>)}. Les regroupements de chapitres sont des repères de révision.</p>}
    {user.studyProfile === "ingenieur" && (user.studyYear === 2 || user.studyYear === 3) && <p className="text-xs leading-6" style={{ color: dc.muted }}>Références sur les domaines de formation : {ENGINEERING_CURRICULUM_SOURCES.map((source, index) => <span key={source.url}>{index > 0 && " · "}<a href={source.url} target="_blank" rel="noreferrer" className="underline">{source.name}</a></span>)}.</p>}
  </div>;
}
