"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BookOpenCheck, GraduationCap, Plus, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Btn, Card } from "@/components/ui";
import { QUIZ_AUDIENCES, quizAudienceCatalogue, quizAudienceLabel, type ManualQuizItem } from "@/lib/quizzes/audiences";
import { cx, domainColors } from "@/lib/utils";

const newQuestion = () => ({ key: crypto.randomUUID(), question: "", options: ["", "", "", ""], correct: -1, explanation: "" });
const yearLabel = (year: number) => year === 1 ? "1re année" : `${year}e année`;

export default function AdminQuizPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const [quizzes, setQuizzes] = useState<ManualQuizItem[]>([]);
  const [profile, setProfile] = useState<"bac" | "ingenieur">("bac");
  const [year, setYear] = useState("1");
  const [filter, setFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [audienceKey, setAudienceKey] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [chapter, setChapter] = useState("");
  const [titre, setTitre] = useState("");
  const [questions, setQuestions] = useState<ReturnType<typeof newQuestion>[]>([]);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const field = cx("w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500", isDark ? "border-slate-600 bg-slate-900" : "border-slate-200 bg-white");
  const border = isDark ? "border-slate-700" : "border-slate-200";
  const groups = QUIZ_AUDIENCES.filter(audience => audience.profile === profile && (profile === "bac" || audience.year === Number(year)));
  const visible = quizzes.filter(quiz => groups.some(group => group.key === quiz.audienceKey) && (!filter || quiz.audienceKey === filter));
  const catalogue = quizAudienceCatalogue(audienceKey);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/quizzes", { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) setQuizzes(data.quizzes);
      })
      .catch(() => { if (!controller.signal.aborted) setLoadFailed(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  function openForm() {
    setAudienceKey(filter || (groups.length === 1 ? groups[0].key : ""));
    setSubjectId("");
    setChapter("");
    setTitre("");
    setQuestions([newQuestion()]);
    setError("");
    setNotice("");
    setFormOpen(true);
  }

  function editQuestion(key: string, update: Partial<ReturnType<typeof newQuestion>>) {
    setQuestions(current => current.map(question => question.key === key ? { ...question, ...update } : question));
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/quizzes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audienceKey, subjectId, chapter, titre, questions }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? "Publication impossible.");
      const audience = QUIZ_AUDIENCES.find(item => item.key === audienceKey)!;
      setProfile(audience.profile);
      if (audience.year) setYear(String(audience.year));
      setFilter(audience.year === 1 ? "" : audienceKey);
      setQuizzes(current => [data.quiz, ...current]);
      setFormOpen(false);
      setNotice("Quiz publié pour le public sélectionné.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Publication impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (busy) return;
    setBusy(true);
    setDeleteId(null);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/quizzes/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Impossible de retirer ce quiz.");
      setQuizzes(current => current.filter(quiz => quiz.id !== id));
      setNotice("Quiz retiré.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Suppression impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5" style={{ color: dc.text }}>
      {deleteId !== null && <ConfirmModal isDark={isDark} title="Retirer ce quiz ?" message="Il ne sera plus proposé aux étudiants." onConfirm={() => remove(deleteId)} onCancel={() => setDeleteId(null)} />}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quiz & Questions</h1>
          <p className="mt-1 text-sm" style={{ color: dc.muted }}>Quiz manuels destinés aux étudiants d’un parcours.</p>
        </div>
        {!formOpen && <Btn onClick={openForm} disabled={loading || busy}><Plus size={17} /> Créer un quiz</Btn>}
      </header>
      {notice && <p role="status" className={isDark ? "text-emerald-300" : "text-emerald-700"}>{notice}</p>}
      {error && !formOpen && <p role="alert" className="text-red-500">{error}</p>}
      {formOpen && <Card isDark={isDark} className="p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold">Nouveau quiz manuel</h2>
        <form onSubmit={publish}>
          <fieldset disabled={busy} className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium"><span>Public du quiz</span>
                <select required value={audienceKey} className={field} onChange={event => { setAudienceKey(event.target.value); setSubjectId(""); setChapter(""); }}>
                  <option value="">Choisir un parcours</option>
                  <optgroup label="Baccalauréat">{QUIZ_AUDIENCES.filter(item => item.profile === "bac").map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</optgroup>
                  <optgroup label="Cycle ingénieur">{QUIZ_AUDIENCES.filter(item => item.profile === "ingenieur").map(item => <option key={item.key} value={item.key}>{quizAudienceLabel(item.key)}</option>)}</optgroup>
                </select>
              </label>
              <label className="space-y-1 text-sm font-medium"><span>Titre du quiz</span><input required maxLength={200} className={field} value={titre} onChange={event => setTitre(event.target.value)} /></label>
              <label className="space-y-1 text-sm font-medium"><span>Matière</span>
                <select required disabled={!catalogue} value={subjectId} className={field} onChange={event => { setSubjectId(event.target.value); setChapter(""); }}>
                  <option value="">Choisir une matière</option>
                  {catalogue?.subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-sm font-medium"><span>Chapitre</span>
                <select required disabled={!subjectId} value={chapter} className={field} onChange={event => setChapter(event.target.value)}>
                  <option value="">Choisir un chapitre</option>
                  {catalogue?.chapters[subjectId]?.map(item => <option key={item.name}>{item.name}</option>)}
                </select>
              </label>
            </div>
            <div className="space-y-3">
              {questions.map((item, index) => (
                <fieldset key={item.key} className={cx("min-w-0 space-y-3 rounded-xl border p-4", border)}>
                  <legend className="px-1 text-sm font-semibold">Question {index + 1}</legend>
                  <label className="block space-y-1 text-sm"><span>Énoncé</span><textarea required maxLength={1500} rows={2} className={field} value={item.question} onChange={event => editQuestion(item.key, { question: event.target.value })} /></label>
                  <p className="text-xs" style={{ color: dc.muted }}>Sélectionnez la bonne réponse et renseignez les quatre choix.</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {item.options.map((option, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input type="radio" required name={item.key} aria-label={`Le choix ${index + 1} est correct`} checked={item.correct === index} onChange={() => editQuestion(item.key, { correct: index })} />
                        <input required maxLength={500} aria-label={`Choix ${index + 1}`} placeholder={`Choix ${index + 1}`} className={field} value={option} onChange={event => editQuestion(item.key, { options: item.options.map((text, i) => i === index ? event.target.value : text) })} />
                      </div>
                    ))}
                  </div>
                  <label className="block space-y-1 text-sm"><span>Explication de la bonne réponse</span><textarea required maxLength={2000} rows={2} className={field} value={item.explanation} onChange={event => editQuestion(item.key, { explanation: event.target.value })} /></label>
                  {questions.length > 1 && <Btn variant="ghost" size="sm" onClick={() => setQuestions(current => current.filter(question => question.key !== item.key))}><Trash2 size={14} /> Retirer la question</Btn>}
                </fieldset>
              ))}
              <Btn variant="secondary" size="sm" disabled={questions.length >= 20} onClick={() => setQuestions(current => [...current, newQuestion()])}><Plus size={15} /> Ajouter une question</Btn>
            </div>
            {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
            <div className="flex flex-wrap gap-2">
              <Btn type="submit" disabled={!audienceKey || !subjectId || !chapter}>{busy ? "Publication…" : "Publier le quiz"}</Btn>
              <Btn variant="secondary" onClick={() => { setFormOpen(false); setError(""); }}>Annuler</Btn>
            </div>
          </fieldset>
        </form>
      </Card>}

      <Card isDark={isDark} className="overflow-hidden">
        <div className={cx("space-y-4 border-b p-4 sm:p-5", border)}>
          <div className="flex flex-wrap gap-2" aria-label="Parcours du catalogue">
            {(["bac", "ingenieur"] as const).map(item => (
              <button key={item} type="button" aria-pressed={profile === item} onClick={() => { setProfile(item); setFilter(""); }} className={cx(
                "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
                profile === item ? "bg-indigo-600 text-white" : isDark ? "bg-slate-700" : "bg-slate-100",
              )}><GraduationCap size={16} aria-hidden="true" /> {item === "bac" ? "Baccalauréat" : "Cycle ingénieur"}</button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {profile === "ingenieur" && <label className="space-y-1 text-sm font-medium"><span>Niveau</span>
              <select value={year} className={field} onChange={event => { setYear(event.target.value); setFilter(""); }}>
                {[1, 2, 3].map(item => <option key={item} value={item}>{yearLabel(item)}</option>)}
              </select>
            </label>}
            {profile === "ingenieur" && year === "1" ? <div className="space-y-1 text-sm font-medium">
              <p>Spécialité</p><p className={field}>Tronc commun</p>
            </div> : <label className="space-y-1 text-sm font-medium"><span>{profile === "bac" ? "Section" : "Spécialité"}</span>
              <select value={filter} className={field} onChange={event => setFilter(event.target.value)}>
                <option value="">{profile === "bac" ? "Toutes les sections" : "Toutes les spécialités"}</option>
                {groups.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
              </select>
            </label>}
          </div>
        </div>
        {loading ? <p role="status" className="p-5">Chargement des quiz…</p> : loadFailed ? <p role="alert" className="p-5 text-red-500">Impossible de charger le catalogue.</p> : visible.length ? (
          <ul>
            {visible.map(quiz => (
              <li key={quiz.id} className={cx("flex items-start justify-between gap-3 p-4 sm:px-5", border, "border-b last:border-0")}>
                <div className="min-w-0">
                  <h3 className="break-words font-semibold">{quiz.titre}</h3>
                  <p className="mt-1 text-sm" style={{ color: dc.muted }}>{[quiz.audienceKey && quizAudienceLabel(quiz.audienceKey), quiz.subject, quiz.chapter, `${quiz.questionCount} question(s)`].filter(Boolean).join(" · ")}</p>
                </div>
                <Btn variant="ghost" size="sm" disabled={busy} onClick={() => setDeleteId(quiz.id)}><Trash2 size={14} /> Retirer</Btn>
              </li>
            ))}
          </ul>
        ) : <div className="px-4 py-12 text-center">
          <BookOpenCheck size={26} aria-hidden="true" className="mx-auto mb-3 text-indigo-500" />
          <p className="font-semibold">Aucun quiz manuel pour cette sélection</p>
        </div>}
      </Card>
    </div>
  );
}
