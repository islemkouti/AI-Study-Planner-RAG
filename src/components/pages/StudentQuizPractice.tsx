"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, HelpCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { chaptersForProfile, quizForProfile, studyLevelLabel, subjectsForProfile } from "@/lib/studyProfiles";
import type { PracticeQuiz } from "@/lib/quizzes/types";
import { saveProgress } from "@/lib/saveProgress";
import { cx, domainColors } from "@/lib/utils";
import { Btn, Card, ProgressBar } from "@/components/ui";

type Mode = "setup" | "quiz" | "result" | "cards";
export default function StudentQuizPractice({ isDark }: { isDark: boolean }) {
  const { user, loading } = useSession();
  const dc = domainColors(isDark);
  const subjects = subjectsForProfile(user?.studyProfile ?? null, user?.studyYear, user?.bacTrack, user?.specialty);
  const chapterCatalogue = chaptersForProfile(user?.studyProfile ?? null, user?.studyYear, user?.bacTrack, user?.specialty);
  const [subjectId, setSubjectId] = useState("");
  const [chapter, setChapter] = useState("all");
  const [mode, setMode] = useState<Mode>("setup");
  const [active, setActive] = useState<PracticeQuiz | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [hint, setHint] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [points, setPoints] = useState(0);
  const [manual, setManual] = useState<{ subject: string; quizzes: PracticeQuiz[]; failed?: boolean } | null>(null);
  const [generating, setGenerating] = useState(false);
  const requestId = useRef("");
  const saveLock = useRef(false);
  const currentSubjectId = subjects.some(subject => subject.id === subjectId) ? subjectId : subjects[0]?.id ?? "";
  const availableChapters = chapterCatalogue[currentSubjectId] ?? [];
  const currentChapter = chapter === "all" || availableChapters.some(item => item.name === chapter) ? chapter : "all";
  const preview = quizForProfile(user?.studyProfile ?? null, user?.studyYear, user?.bacTrack, user?.specialty, { subjectId: currentSubjectId, chapter: currentChapter });

  useEffect(() => {
    setMode("setup"); setActive(null); setError("");
    const params = new URLSearchParams(window.location.search);
    const requestedSubject = params.get("subject");
    const requestedChapter = params.get("chapter");
    const available = subjectsForProfile(user?.studyProfile ?? null, user?.studyYear, user?.bacTrack, user?.specialty);
    const chosen = available.find(subject => subject.id === requestedSubject) ?? available[0];
    setSubjectId(chosen?.id ?? "");
    const chapters = chaptersForProfile(user?.studyProfile ?? null, user?.studyYear, user?.bacTrack, user?.specialty)[chosen?.id ?? ""] ?? [];
    setChapter(requestedChapter && chapters.some(item => item.name === requestedChapter) ? requestedChapter : "all");
  }, [user?.id, user?.studyProfile, user?.studyYear, user?.bacTrack, user?.specialty]);

  useEffect(() => {
    if (!user?.id || !currentSubjectId) return;
    const controller = new AbortController();
    fetch(`/api/student/quizzes?subject=${encodeURIComponent(currentSubjectId)}`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) setManual({ subject: currentSubjectId, quizzes: data.quizzes });
      })
      .catch(() => { if (!controller.signal.aborted) setManual({ subject: currentSubjectId, quizzes: [], failed: true }); });
    return () => controller.abort();
  }, [currentSubjectId, user?.id, user?.studyProfile, user?.studyYear, user?.bacTrack, user?.specialty]);

  function start(goal: "quiz" | "cards", quiz = preview) {
    if (!quiz.questions.length || saving) return;
    requestId.current = crypto.randomUUID();
    setActive(quiz); setAnswers(quiz.questions.map(() => null)); setIndex(0); setHint(false);
    setFlipped(false); setReviewed([]); setError(""); setPoints(0); setMode(goal);
  }
  async function generateQuiz() {
    if (generating || currentChapter === "all") return;
    setGenerating(true);
    setError("");
    try {
      const response = await fetch("/api/student/quizzes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId: currentSubjectId, chapter: currentChapter }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.quiz) throw new Error(data?.error ?? "Impossible de lancer le quiz IA.");
      start("quiz", data.quiz);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de lancer le quiz IA.");
    } finally {
      setGenerating(false);
    }
  }
  async function next() {
    if (!active || answers[index] === null || saveLock.current) return;
    if (index < active.questions.length - 1) { setIndex(value => value + 1); setHint(false); return; }
    saveLock.current = true; setSaving(true); setError("");
    try {
      const result = await saveProgress({ type: "quiz", requestId: requestId.current, answers, subjectId: active.subjectId, chapter: active.chapter, quizId: active.id });
      setPoints(result.points ?? 0); setMode("result");
    } catch (error) { setError(error instanceof Error ? error.message : "Enregistrement impossible."); }
    finally { saveLock.current = false; setSaving(false); }
  }
  async function validateCard() {
    if (!active || !flipped || reviewed.includes(index) || saveLock.current) return;
    saveLock.current = true; setSaving(true); setError("");
    try {
      await saveProgress({ type: "flashcard", requestId: requestId.current, cardIndex: index, subjectId: active.subjectId, chapter: active.chapter, quizId: active.id });
      setReviewed(current => [...current, index]);
    } catch (error) { setError(error instanceof Error ? error.message : "Enregistrement impossible."); }
    finally { saveLock.current = false; setSaving(false); }
  }
  const selectStyle = cx("w-full rounded-xl border px-3 py-3 text-sm", isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200");
  const quizHref = (name: string) => `/library?subject=${encodeURIComponent(active?.subjectId ?? "")}&chapter=${encodeURIComponent(name)}`;
  const manualQuizzes = manual?.subject === currentSubjectId ? manual.quizzes.filter(quiz => currentChapter === "all" || quiz.chapter === currentChapter) : [];
  if (loading || !user) return <p role="status" style={{ color: dc.muted }}>Chargement de votre parcours…</p>;

  if (mode === "setup" || !active) return <div className="mx-auto max-w-3xl space-y-5" style={{ color: dc.text }}>
    <div><p className="text-sm font-semibold text-indigo-500">{studyLevelLabel(user)}</p><h1 className="mt-1 text-2xl font-bold">Quiz par matière et chapitre</h1><p className="mt-2 text-sm" style={{ color: dc.muted }}>Choisissez une matière et un chapitre de votre parcours.</p></div>
    <Card isDark={isDark} className="space-y-5 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold"><span>Matière</span><select aria-label="Matière du quiz" value={currentSubjectId} className={selectStyle} disabled={generating} onChange={event => { setSubjectId(event.target.value); setChapter("all"); setError(""); }}>{subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>
        <label className="space-y-2 text-sm font-semibold"><span>Chapitre ou cours</span><select aria-label="Chapitre du quiz" value={currentChapter} className={selectStyle} disabled={generating} onChange={event => { setChapter(event.target.value); setError(""); }}><option value="all">Tous les chapitres de la matière</option>{availableChapters.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
      </div>
      <div className="rounded-xl border border-indigo-200 p-4 text-sm">
        <p className="font-semibold">{preview.subjectName}</p>
        <p className="mt-1" style={{ color: dc.muted }}>{preview.questions.length} questions · {currentChapter === "all" ? "Révision de la matière" : currentChapter}</p>
      </div>
      {!preview.questions.length && <p role="status" style={{ color: dc.muted }}>Aucun quiz disponible pour cette sélection. Vérifiez votre parcours.</p>}
      <div className="flex flex-wrap gap-3">
        <Btn disabled={generating || !preview.questions.length} onClick={() => start("quiz")}>Lancer le quiz de révision</Btn>
        <Btn variant="secondary" disabled={generating || !preview.questions.length} onClick={() => start("cards")}>Réviser en flashcards</Btn>
        <Btn variant="secondary" disabled={generating || currentChapter === "all"} onClick={generateQuiz}><Sparkles size={16} /> {generating ? "Préparation du quiz…" : "Lancer le quiz IA"}</Btn>
      </div>
      {currentChapter === "all" && <p className="text-xs" style={{ color: dc.muted }}>Sélectionnez un chapitre précis pour lancer un quiz IA.</p>}
      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
    </Card>
    {manual?.subject === currentSubjectId && manual.failed && <p role="alert" className="text-sm text-red-500">Impossible de charger les quiz manuels.</p>}
    {manualQuizzes.length > 0 && <Card isDark={isDark} className="space-y-3 p-5">
      <h2 className="font-semibold">Quiz publiés pour votre parcours</h2>
      <ul className="divide-y divide-slate-500/20">
        {manualQuizzes.map(quiz => <li key={quiz.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
          <div><h3 className="text-sm font-semibold">{quiz.title}</h3><p className="text-xs" style={{ color: dc.muted }}>{quiz.chapter} · {quiz.questions.length} question(s)</p></div>
          <Btn variant="secondary" size="sm" disabled={generating} onClick={() => start("quiz", quiz)}>Démarrer</Btn>
        </li>)}
      </ul>
    </Card>}
  </div>;

  const question = active.questions[index];
  const answer = answers[index];
  const correctCount = answers.filter((answer, i) => answer === active.questions[i].correct).length;
  if (mode === "result") return <div className="mx-auto max-w-3xl space-y-5" style={{ color: dc.text }}>
    <Card isDark={isDark} className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Résultat : {Math.round(100 * correctCount / active.questions.length)} %</h1>
      <p>{[active.title, active.subjectName, active.chapter === "all" ? "Tous les chapitres" : active.chapter].filter(Boolean).join(" · ")}</p>
      <p>{correctCount}/{active.questions.length} bonnes réponses · +{points} XP enregistrés.</p>
      <p className="text-sm" style={{ color: dc.muted }}>La progression des chapitres testés a été actualisée. Revoyez les corrections avant une nouvelle tentative.</p>
      <div className="flex flex-wrap gap-3"><Btn variant="secondary" onClick={() => start("quiz", active)}><RotateCcw size={16} /> Recommencer</Btn><Btn variant="primary" onClick={() => setMode("setup")}>Choisir un autre cours</Btn></div>
    </Card>
    {active.questions.map((item, i) => <Card key={item.id} isDark={isDark} className="space-y-2 p-5">
      <p className={answers[i] === item.correct ? "text-emerald-600" : "text-orange-600"}>{answers[i] === item.correct ? "Réponse correcte" : "À revoir"} · {active.chapters[i]}</p>
      <h2 className="font-semibold" dir="auto">{item.question}</h2><p className="text-sm" dir="auto">Votre réponse : {item.options[answers[i]!]}</p><p className="text-sm font-medium" dir="auto">Réponse attendue : {item.options[item.correct]}</p><p className="text-sm leading-relaxed" dir="auto" style={{ color: dc.muted }}>{item.explanation}</p><Link className="inline-block text-sm text-indigo-500 underline" href={quizHref(active.chapters[i])}>Revoir ce chapitre</Link>
    </Card>)}
  </div>;

  return <div className="mx-auto max-w-3xl space-y-4" style={{ color: dc.text }}>
    <div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-indigo-500">{active.subjectName} · {active.chapters[index]}</p><h1 className="mt-1 text-xl font-bold">{mode === "cards" ? "Carte" : "Question"} {index + 1}/{active.questions.length}</h1><p className="mt-1 text-xs" style={{ color: dc.muted }}>{question.difficulty}</p></div><Btn variant="ghost" disabled={saving} onClick={() => setMode("setup")}><X size={16} /> Quitter</Btn></div>
    <ProgressBar value={100 * (index + 1) / active.questions.length} color="#4F46E5" size="md" />
    {mode === "cards" ? <>
      <Card isDark={isDark} className="space-y-4 p-6"><h2 className="text-lg font-semibold" dir="auto">{question.question}</h2>{flipped ? <><p className="font-medium text-emerald-600" dir="auto">{question.options[question.correct]}</p><p className="text-sm leading-relaxed" dir="auto">{question.explanation}</p></> : <Btn variant="secondary" onClick={() => setFlipped(true)}>Afficher la réponse</Btn>}</Card>
      <div className="flex flex-wrap justify-between gap-3"><Btn variant="secondary" disabled={!index || saving} onClick={() => { setIndex(i => i - 1); setFlipped(false); }}><ChevronLeft size={16} /> Précédente</Btn><Btn variant="primary" disabled={saving || !flipped || reviewed.includes(index)} onClick={validateCard}>{reviewed.includes(index) ? "Carte validée ✓" : saving ? "Enregistrement…" : "Carte révisée (+2 XP)"}</Btn><Btn variant="secondary" disabled={index === active.questions.length - 1 || saving} onClick={() => { setIndex(i => i + 1); setFlipped(false); }}>Suivante <ChevronRight size={16} /></Btn></div>
      <p className="text-sm" style={{ color: dc.muted }}>{reviewed.length}/{active.questions.length} cartes validées. La lecture d’une carte compte comme révision et ne constitue pas un résultat de quiz.</p>
    </> : <>
      <Card isDark={isDark} className="space-y-4 p-6"><h2 className="text-lg font-semibold" dir="auto">{question.question}</h2>
        {question.options.map((option, i) => <button type="button" key={i} disabled={answer !== null} aria-pressed={answer === i} onClick={() => setAnswers(current => current.map((value, at) => at === index ? i : value))} className={cx("flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left text-sm", answer !== null && i === question.correct ? "border-emerald-500" : answer === i ? "border-orange-500" : isDark ? "border-slate-700" : "border-slate-200 hover:border-indigo-400")}><span className="shrink-0 font-bold">{answer !== null && i === question.correct ? <Check size={16} /> : String.fromCharCode(65 + i)}</span><span dir="auto" className="flex-1">{option}</span></button>)}
        {answer !== null && <div className="rounded-xl border border-indigo-200 p-4"><p className="mb-2 font-semibold">{answer === question.correct ? "Bonne réponse" : "Correction"}</p><p className="text-sm leading-relaxed" dir="auto">{question.explanation}</p></div>}
        {hint && answer === null && <p className="text-sm" style={{ color: dc.muted }}>{question.hint}</p>}
      </Card>
      <div className="flex justify-between gap-3">{answer === null ? (question.hint && <Btn variant="ghost" onClick={() => setHint(true)} disabled={hint}><HelpCircle size={16} /> Indice</Btn>) : <Btn variant="primary" disabled={saving} onClick={next}>{saving ? "Enregistrement…" : index === active.questions.length - 1 ? "Enregistrer et voir le résultat" : "Question suivante"}<ChevronRight size={16} /></Btn>}</div>
    </>}
    {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
  </div>;
}
