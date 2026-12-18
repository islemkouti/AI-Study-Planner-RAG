"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/useSession";
import { BAC_TRACKS, isBacTrack, validBacAverage, validBacScore, type BacTrack } from "@/lib/bacTracks";
import BacOrientationExplorer from "@/components/pages/BacOrientationExplorer";
import RiasecRecommendations from "@/components/pages/RiasecRecommendations";
import { ENGINEERING_CURRICULUM_NOTE, engineeringCatalogue } from "@/lib/engineeringCurriculum";
import { subjectsForProfile, canOrient } from "@/lib/studyProfiles";
import { ENGINEERING_SPECIALTIES, ENGINEERING_ORIENTATION_QUESTIONS, engineeringOrientationSummary, orientationQuestions, orientationResults, isEngineeringSpecialty } from "@/lib/engineeringSpecialties";
import {
  BookOpen,
  ChevronRight,
  ChevronLeft,
  Check,
  Brain,
  Sparkles,
  GraduationCap,
  Trophy,
} from "lucide-react";
import { T } from "@/lib/data";
import { cx } from "@/lib/utils";
import { Btn, ProgressBar } from "@/components/ui";


// ─── Onboarding ───────────────────────────────────────────

export default function OnboardingPage({ onComplete, onEnter }: { onComplete: () => void; onEnter: () => void }) {
  const [step, setStep] = useState(1);
  const { user } = useSession();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [profile, setProfile] = useState<"bac" | "ingenieur" | null>(null);
  const [studyYear, setStudyYear] = useState<number | null>(null);
  const [bacObtained, setBacObtained] = useState<boolean | null>(null);
  const [bacTrack, setBacTrack] = useState<BacTrack | null>(null);
  const [bacAverage, setBacAverage] = useState("");
  const [bacScore, setBacScore] = useState("");
  const averageValue = Number(bacAverage.replace(",", "."));
  const scoreValue = Number(bacScore.replace(",", "."));
  const bacResultsValid = validBacAverage(averageValue) && validBacScore(scoreValue);
  const [directSpecialty, setDirectSpecialty] = useState("");
  const [orientationRecommendation, setOrientationRecommendation] = useState("");
  const initializedUserId = useRef<number | null>(null);
  useEffect(() => {
    if (!user || initializedUserId.current === user.id) return;
    initializedUserId.current = user.id;
    if (user?.studyProfile) setProfile(user.studyProfile);
    if (user?.studyYear) setStudyYear(user.studyYear);
    if (typeof user?.bacObtained === "boolean") setBacObtained(user.bacObtained);
    if (isBacTrack(user.bacTrack)) setBacTrack(user.bacTrack);
    if (user.bacAverage != null) setBacAverage(String(user.bacAverage));
    if (user.bacScore != null) setBacScore(String(user.bacScore));
    if (isEngineeringSpecialty(user.specialty)) setDirectSpecialty(user.specialty);
    if (user.studyYear === 1 && isEngineeringSpecialty(user.orientationRecommendation)) {
      setOrientationRecommendation(user.orientationRecommendation);
    }
  }, [user]);
  const orientationAllowed = profile === "ingenieur" && canOrient({ studyProfile: profile, studyYear, bacObtained });
  const directEntry = profile === "ingenieur" && (studyYear === 2 || studyYear === 3);
  const ORIENTATION_QUESTIONS = orientationQuestions(profile);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

  const results = orientationResults(profile, answers);
  const orientationSummary = engineeringOrientationSummary(answers);

  function handleAnswer(spec: string) {
    const newAnswers = [...answers];
    newAnswers[qIndex] = spec;
    setAnswers(newAnswers);
    setSaveError("");
  }

  function nextOrientationQuestion() {
    if (!ORIENTATION_QUESTIONS[qIndex].options.some(option => option.specialty === answers[qIndex])) return;
    if (qIndex < ORIENTATION_QUESTIONS.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      const summary = engineeringOrientationSummary(answers);
      setStep(3);
      if (!orientationRecommendation && summary.leaders.length === 1) void saveOrientation(summary.leaders[0]);
    }
  }

  const subjects = subjectsForProfile(profile, studyYear, bacTrack, directSpecialty).map(s => s.name);

  function continueToSubjects() {
    setSelectedSubjects(subjects);
    setStep(4);
  }

  async function confirmProfile(chosenSpecialty = directSpecialty, stayOnProfile = false) {
    if (!profile || saving || (profile === "bac" && (!bacTrack || (bacObtained === true && !bacResultsValid)))) return;
    setSaving(true); setSaveError("");
    try {
      const response = await fetch("/api/student/profile", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile, studyYear, bacObtained, bacTrack, bacAverage: averageValue, bacScore: scoreValue, specialty: chosenSpecialty }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      window.dispatchEvent(new Event("session-user-updated"));
      if (directEntry) {
        setDirectSpecialty(chosenSpecialty);
        if (!stayOnProfile) onEnter();
        return;
      }
      if (orientationAllowed && !orientationRecommendation) setStep(2);
      else continueToSubjects();
    } catch (error) { setSaveError(error instanceof Error ? error.message : "Impossible de sauvegarder votre catégorie."); }
    finally { setSaving(false); }
  }

  async function saveOrientation(chosenSpecialty: string) {
    if (saving || !isEngineeringSpecialty(chosenSpecialty) || orientationRecommendation === chosenSpecialty) return;
    setSaving(true); setSaveError("");
    try {
      const response = await fetch("/api/student/orientation", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers, specialty: chosenSpecialty }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      window.dispatchEvent(new Event("session-user-updated"));
      setOrientationRecommendation(data.specialty);
    } catch (error) { setSaveError(error instanceof Error ? error.message : "Impossible de sauvegarder votre orientation."); }
    finally { setSaving(false); }
  }
  const totalSteps = directEntry ? 1 : orientationAllowed ? 4 : 2;
  const currentStep = step === 4 ? totalSteps : step;
  const questionProgress = step === 2 ? qIndex / ORIENTATION_QUESTIONS.length : 0;
  const progressPct = (currentStep + questionProgress) / totalSteps * 100;
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center gap-2 justify-center mb-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200"><Brain size={20} className="text-white" /></div>
            <span className="font-bold text-xl">AI Study Planner</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 mb-3">
            <div className="h-2 rounded-full bg-indigo-600 transition-all duration-500" style={{ width: `${progressPct}%` }} />
          </div>
          <p className="text-sm text-slate-500">Étape {currentStep} sur {totalSteps}</p>
        </div>

        {/* Step 1: Profile choice */}
        {step === 1 && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Quel est votre profil ?</h2>
            <p className="text-slate-500 mb-8">Choisissez votre niveau d'études pour personnaliser votre expérience.</p>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { id: "bac" as const, label: "Baccalauréat", desc: "Préparation au bac ou orientation après son obtention", icon: BookOpen, color: T.teal },
                { id: "ingenieur" as const, label: "Cycle Ingénieur", desc: "1re, 2e ou 3e année du cycle ingénieur", icon: GraduationCap, color: T.indigo },
              ].map(p => {
                const Icon = p.icon;
                const selected = profile === p.id;
                return (
                  <button
                    key={p.id}
                    disabled={saving}
                    onClick={() => { setProfile(p.id); setAnswers([]); setQIndex(0); setSaveError(""); }}
                    className={cx(
                      "text-left rounded-2xl border-2 p-6 transition-all duration-200 cursor-pointer hover:-translate-y-1",
                      selected ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-300"
                    )}
                  >
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: p.color + "20" }}>
                      <Icon size={24} style={{ color: p.color }} />
                    </div>
                    <div className="font-bold text-lg mb-1">{p.label}</div>
                    <div className="text-sm text-slate-500">{p.desc}</div>
                    {selected && <div className="mt-3 flex items-center gap-1 text-indigo-600 text-sm font-semibold"><Check size={16} /> Sélectionné</div>}
                  </button>
                );
              })}
            </div>
            {profile === "ingenieur" && (
              <fieldset className="mt-6">
                <legend className="mb-3 text-sm font-semibold text-slate-800">Votre année dans le cycle ingénieur</legend>
                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3].map(year => <button key={year} type="button" aria-pressed={studyYear === year}
                    disabled={saving}
                    onClick={() => { setStudyYear(year); setAnswers([]); setQIndex(0); setSaveError(""); }}
                    className={cx("rounded-xl border-2 p-4 text-sm font-semibold", studyYear === year ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600")}>
                    {year === 1 ? "1re" : `${year}e`} année
                  </button>)}
                </div>
              </fieldset>
            )}
            {profile === "bac" && (
              <fieldset className="mt-6">
                <legend className="mb-3 text-sm font-semibold text-slate-800">Avez-vous obtenu votre baccalauréat ?</legend>
                <div className="grid grid-cols-2 gap-3">
                  {[{ value: false, label: "En préparation" }, { value: true, label: "Bac obtenu" }].map(option => <button key={option.label} type="button" aria-pressed={bacObtained === option.value}
                    disabled={saving}
                    onClick={() => { setBacObtained(option.value); setAnswers([]); setQIndex(0); setSaveError(""); }}
                    className={cx("rounded-xl border-2 p-4 text-sm font-semibold", bacObtained === option.value ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600")}>
                    {option.label}
                  </button>)}
                </div>
              </fieldset>
            )}
            {profile === "bac" && bacObtained !== null && <>
              <fieldset className="mt-6">
                <legend className="mb-3 text-sm font-semibold text-slate-800">Quel est votre parcours du bac ?</legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {BAC_TRACKS.map(track => <button key={track.id} type="button" aria-pressed={bacTrack === track.id} disabled={saving}
                    onClick={() => { setBacTrack(track.id); setSaveError(""); }}
                    className={cx("rounded-xl border-2 p-3 text-sm font-semibold", bacTrack === track.id ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600 hover:border-indigo-300")}>
                    {track.name}
                  </button>)}
                </div>
              </fieldset>
              {bacObtained && <fieldset className="mt-5">
                <legend className="mb-3 text-sm font-semibold text-slate-800">Vos résultats du baccalauréat</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-sm font-medium text-slate-700">Moyenne générale / 20
                    <input type="text" inputMode="decimal" value={bacAverage} disabled={saving} onChange={event => setBacAverage(event.target.value)} placeholder="Ex. : 14,50" aria-invalid={!!bacAverage && !validBacAverage(averageValue)} className="mt-2 w-full rounded-xl border border-slate-200 p-3" />
                  </label>
                  <label className="text-sm font-medium text-slate-700">Score d’orientation de référence
                    <input type="text" inputMode="decimal" value={bacScore} disabled={saving} onChange={event => setBacScore(event.target.value)} placeholder="Ex. : 150,25" aria-invalid={!!bacScore && !validBacScore(scoreValue)} className="mt-2 w-full rounded-xl border border-slate-200 p-3" />
                  </label>
                </div>
                <p className="mt-2 text-xs text-slate-500">Moyenne : de 10 à 20. Score : supérieur à 0, jusqu’à 400. La comparaison utilise votre score saisi. En Tunisie, le score T varie selon la formule de chaque formation et le bonus géographique : vérifiez votre score spécifique dans les détails avant de faire vos choix.</p>
                {(!!bacAverage && !validBacAverage(averageValue) || !!bacScore && !validBacScore(scoreValue)) && <p role="alert" className="mt-2 text-sm text-red-600">Vérifiez votre moyenne et votre score.</p>}
              </fieldset>}
              {bacTrack && (
                <div hidden={bacObtained === true && !bacResultsValid}>
                  <BacOrientationExplorer key={bacTrack} track={bacTrack}
                    score={bacObtained && bacResultsValid ? scoreValue : undefined}
                    average={bacObtained && bacResultsValid ? averageValue : undefined} />
                </div>
              )}
            </>}
            {directEntry && <fieldset className="mt-6">
              <legend className="text-sm font-semibold text-slate-800 mb-3">Sélectionnez votre spécialité</legend>
              <div className="grid sm:grid-cols-2 gap-3">
                {ENGINEERING_SPECIALTIES.map(s => <button key={s.id} type="button" aria-pressed={directSpecialty === s.id} disabled={saving}
                  onClick={() => void confirmProfile(s.id, true)}
                  className={cx("rounded-xl border-2 p-4 text-left", directSpecialty === s.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-300")}>
                  <span className="block font-semibold text-sm text-slate-900">{s.name}</span>
                  <span className="block text-xs text-slate-500 mt-2">{s.description}</span>
                </button>)}
              </div>
              {directSpecialty && <div className="mt-4 rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-800">Vos matières de {studyYear}e année</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{engineeringCatalogue(studyYear, directSpecialty)?.subjects.map(subject => <li key={subject.id}>{subject.name} · {subject.chapters} chapitres</li>)}</ul>
                <p className="mt-3 text-xs text-slate-500">{ENGINEERING_CURRICULUM_NOTE}</p>
              </div>}
            </fieldset>}
            {profile && <p className="mt-4 text-xs text-slate-500">{directEntry ? "Sélectionnez la spécialité que vous étudiez cette année." : orientationAllowed ? "En 1re année, vous suivez le tronc commun de génie informatique. Le test facultatif vous aide à découvrir les spécialités de 2e année." : "Votre parcours se poursuit directement vers les outils de révision et les matières."}</p>}
            {orientationAllowed && orientationRecommendation && <p className="mt-2 text-sm text-slate-600">Piste enregistrée pour la 2e année · {ENGINEERING_SPECIALTIES.find(item => item.id === orientationRecommendation)?.name}</p>}
            {saveError && <p role="alert" className="mt-4 text-sm text-red-600">{saveError}</p>}
            <Btn variant="primary" size="lg" onClick={() => void confirmProfile()} disabled={!profile || saving || (profile === "ingenieur" ? !studyYear : bacObtained === null) || (profile === "bac" && (!bacTrack || (bacObtained === true && !bacResultsValid))) || (directEntry && !directSpecialty)} className="w-full mt-6">
              {saving ? "Enregistrement..." : directEntry ? "Accéder à mon espace" : "Continuer"} <ChevronRight size={18} />
            </Btn>
          </div>
        )}

        {/* Step 2: Orientation test */}
        {step === 2 && orientationAllowed && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
            <p className="mb-4 text-sm text-slate-500">Orientation de 1re année · 12 situations pour explorer vos intérêts. Il n’y a pas de bonne ou de mauvaise réponse et aucune connaissance préalable des outils n’est nécessaire. Choisissez l’activité qui vous attire ; vous pouvez aussi indiquer que vous ne savez pas encore.</p>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                Question {qIndex + 1}/{ORIENTATION_QUESTIONS.length}
              </span>
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-1.5 bg-indigo-500 rounded-full transition-all duration-300" style={{ width: `${((qIndex) / ORIENTATION_QUESTIONS.length) * 100}%` }} />
              </div>
            </div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-600">{ORIENTATION_QUESTIONS[qIndex].theme}</p>
            <h2 className="text-xl font-bold text-slate-900 mb-3">{ORIENTATION_QUESTIONS[qIndex].question}</h2>
            <p className="mb-6 text-sm leading-relaxed text-slate-500">{ORIENTATION_QUESTIONS[qIndex].context}</p>
            <div className="space-y-3">
              {ORIENTATION_QUESTIONS[qIndex].options.map((opt, i) => {
                const Icon = opt.icon;
                return (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={answers[qIndex] === opt.specialty}
                    onClick={() => handleAnswer(opt.specialty)}
                    className={cx("w-full text-left flex items-center gap-4 rounded-xl border-2 p-4 hover:border-indigo-400 hover:bg-indigo-50 transition-all duration-150 cursor-pointer group", answers[qIndex] === opt.specialty ? "border-indigo-500 bg-indigo-50" : "border-slate-200")}
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-indigo-100 flex items-center justify-center flex-shrink-0 transition-colors">
                      <Icon size={20} className="text-slate-500 group-hover:text-indigo-600 transition-colors" />
                    </div>
                    <span className="flex-1"><span className="block font-medium text-slate-700 group-hover:text-indigo-700 transition-colors">{opt.label}</span><span className="mt-1 block text-sm leading-relaxed text-slate-500">{opt.detail}</span></span>
                    {answers[qIndex] === opt.specialty && <Check size={18} className="shrink-0 text-indigo-600" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Btn variant="ghost" onClick={() => qIndex > 0 ? setQIndex(qIndex - 1) : setStep(1)}><ChevronLeft size={16} />{qIndex > 0 ? "Question précédente" : "Retour"}</Btn>
              <Btn variant="ghost" onClick={continueToSubjects}>Passer le test</Btn>
              <Btn variant="primary" className="flex-1" disabled={!answers[qIndex]} onClick={nextOrientationQuestion}>{qIndex === ORIENTATION_QUESTIONS.length - 1 ? "Voir mes résultats" : "Question suivante"}<ChevronRight size={16} /></Btn>
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {step === 3 && orientationAllowed && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
                <Trophy size={28} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{orientationSummary.leaders.length === 1 ? "Votre première piste à explorer" : orientationSummary.leaders.length > 1 ? "Plusieurs pistes se dégagent" : "Vos intérêts restent à explorer"}</h2>
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-lg" style={{ background: T.indigoLight, color: T.indigo }}>
                {orientationSummary.leaders.length ? ENGINEERING_SPECIALTIES.filter(item => orientationSummary.leaders.includes(item.id)).map(item => item.name).join(" · ") : "Découvrez les quatre spécialités"}
              </div>
              <p className="text-sm text-slate-500 mt-3">{orientationSummary.expressed} préférences exprimées sur {answers.length} situations · {orientationSummary.undecided} réponses indécises. Les pourcentages indiquent la répartition des préférences exprimées et excluent les réponses indécises. Ils ne mesurent ni votre niveau ni vos chances de réussite.</p>
              {orientationSummary.expressed > 0 && orientationSummary.expressed < 6 && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Vous avez exprimé peu de préférences : ce classement repose sur moins de la moitié des situations. Essayez des activités de découverte avant d’en tirer une conclusion.</p>}
              <p className="text-xs text-slate-500 mt-3">Comparez les projets des quatre spécialités et gardez une piste à explorer pour la 2e année. Votre programme de 1re année suit le tronc commun.</p>
            </div>
            <div className="space-y-3 mb-8">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Toutes les spécialités</p>
              {results.map(r => (
                <div key={r.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{r.name}</span>
                    <span className="text-sm font-bold" style={{ color: r.color }}>{r.match}%</span>
                  </div>
                  <ProgressBar value={r.match} color={r.color} size="md" />
                  {profile === "ingenieur" && (() => {
                    const details = ENGINEERING_SPECIALTIES.find(s => s.id === r.id)!;
                    return <div className={cx("mt-3 mb-6 rounded-xl border p-4 text-sm space-y-3", orientationRecommendation === r.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200")}>
                      <p className="text-slate-600">{details.description}</p>
                      <p className="text-slate-600"><b className="text-slate-800">Vos réponses : </b>{answers.filter(answer => answer === r.id).length} préférence(s) sur {orientationSummary.expressed} exprimées.</p>
                      <p className="text-slate-600"><b className="text-slate-800">Ce qui vous attire : </b>{ENGINEERING_ORIENTATION_QUESTIONS.filter((_, index) => answers[index] === r.id).map(question => question.theme).join(", ") || "Aucune préférence exprimée pour ce domaine pour le moment."}</p>
                      <p className="text-slate-600"><b className="text-slate-800">Compétences : </b>{details.skills}</p>
                      <p className="text-slate-600"><b className="text-slate-800">Exemples de projets : </b>{details.projects}</p>
                      <p className="text-slate-600"><b className="text-slate-800">Métiers possibles : </b>{details.careers}</p>
                      <p className="text-slate-600"><b className="text-slate-800">Pour vérifier votre intérêt : </b>{ENGINEERING_ORIENTATION_QUESTIONS[11].options.find(option => option.specialty === r.id)?.detail}</p>
                      <button type="button" disabled={saving} aria-pressed={orientationRecommendation === r.id} onClick={() => void saveOrientation(r.id)} className="font-semibold text-indigo-700">
                        {orientationRecommendation === r.id ? "Piste enregistrée" : "Garder cette piste"}
                      </button>
                    </div>;
                  })()}
                </div>
              ))}
            </div>
            {orientationSummary.leaders.length !== 1 && !orientationRecommendation && (
              <RiasecRecommendations disabled={saving} onChoose={id => void saveOrientation(id)} />
            )}
            <p role="status" className="mb-3 text-sm text-slate-700">{saving ? "Enregistrement de la piste…" : orientationRecommendation ? `Piste pour la 2e année · ${ENGINEERING_SPECIALTIES.find(item => item.id === orientationRecommendation)?.name}` : ""}</p>
            <div className="flex gap-3">
              <Btn variant="secondary" disabled={saving} onClick={() => { setStep(2); setQIndex(0); setAnswers([]); setSaveError(""); }}>Refaire le test</Btn>
              <Btn variant="primary" onClick={continueToSubjects} disabled={saving} className="flex-1">
                Continuer <ChevronRight size={18} />
              </Btn>
            </div>
            {saveError && <p role="alert" className="mt-3 text-sm text-red-600">{saveError}</p>}
          </div>
        )}

        {/* Choose subjects */}
        {step === 4 && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Choisissez vos matières</h2>
            <p className="text-slate-500 mb-6">Sélectionnez les matières que vous souhaitez réviser. Vous pourrez modifier ça plus tard.</p>
            <div className="space-y-3 mb-6">
              {subjects.map(s => {
                const sel = selectedSubjects.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() => setSelectedSubjects(sel ? selectedSubjects.filter(x => x !== s) : [...selectedSubjects, s])}
                    className={cx(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all cursor-pointer",
                      sel ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-indigo-300"
                    )}
                  >
                    <div className={cx(
                      "w-5 h-5 rounded flex items-center justify-center border-2 transition-all flex-shrink-0",
                      sel ? "border-indigo-500 bg-indigo-500" : "border-slate-300"
                    )}>
                      {sel && <Check size={12} className="text-white" />}
                    </div>
                    <span className={cx("font-medium text-sm", sel ? "text-indigo-700" : "text-slate-700")}>{s}</span>
                  </button>
                );
              })}
            </div>
            <Btn variant="primary" size="lg" onClick={onComplete} disabled={selectedSubjects.length === 0} className="w-full">
              <Sparkles size={18} />
              Configurer mon planning
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
}
