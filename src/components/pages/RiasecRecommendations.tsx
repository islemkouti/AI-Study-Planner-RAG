"use client";

import { useState, type FormEvent } from "react";
import { ENGINEERING_ORIENTATION_QUESTIONS, ENGINEERING_SPECIALTIES } from "@/lib/engineeringSpecialties";

import { engineeringRiasecActivities as questions, riasecLevels as levels } from "@/lib/riasecQuestions";

export default function RiasecRecommendations({ onChoose, disabled }: {
  onChoose: (id: string) => void;
  disabled: boolean;
}) {
  const [ratings, setRatings] = useState(questions.map(() => ""));
  const [results, setResults] = useState<{ id: string; score: number }[]>([]);
  const [usesModel, setUsesModel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [participates, setParticipates] = useState(false);
  const [preference, setPreference] = useState("");
  const [hasSeenRanking, setHasSeenRanking] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [hasCurrentResult, setHasCurrentResult] = useState(false);

  async function recommend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const submittedPreference = participates && !hasSeenRanking ? preference : undefined;
    try {
      const response = await fetch("/api/student/riasec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ratings: ratings.map(Number), preference: submittedPreference }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(body?.error ?? "Le classement est indisponible. Réessaie dans un instant.");
        return;
      }
      setUsesModel(response.headers.get("X-RIASEC-Method") === "logistic");
      setResults(await response.json());
      setHasCurrentResult(true);
      setHasSeenRanking(true);
      if (submittedPreference) setRecorded(true);
    } catch {
      setError("Le classement est indisponible. Réessaie dans un instant.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <details className="mb-8 rounded-xl border border-slate-200 p-4">
      <summary className="cursor-pointer font-semibold text-slate-900">Hésitation entre plusieurs spécialités ?</summary>
      <form onSubmit={recommend} className="mt-4 space-y-4">
        <p className="text-sm text-slate-600">Ce questionnaire facultatif compare ce que vous aimez faire aux activités du génie logiciel, des systèmes embarqués, de la business intelligence et des réseaux. Évaluez votre envie d’essayer chaque activité, même si vous débutez.</p>
        {questions.map((question, index) => (
          <label className="block text-sm text-slate-800" key={question}>
            {question}
            <select required value={ratings[index]} disabled={loading || disabled}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2"
              onChange={event => {
                const value = event.target.value;
                setRatings(current => current.map((note, position) => position === index ? value : note));
                setResults([]);
                setHasCurrentResult(false);
                setError("");
              }}>
              <option value="">Choisir votre niveau d’intérêt</option>
              {levels.map((level, position) => <option key={level} value={position + 1}>{level}</option>)}
            </select>
          </label>
        ))}
        {!hasSeenRanking && (
          <fieldset disabled={loading || disabled} className="space-y-2">
            <label className="flex items-start gap-2 text-sm text-slate-800">
              <input type="checkbox" checked={participates} onChange={event => setParticipates(event.target.checked)} />
              Je souhaite partager mes six notes et ma préférence pour évaluer les recommandations. Mon nom et mon e-mail ne seront pas enregistrés avec ces réponses.
            </label>
            {participates && (
              <label className="block text-sm text-slate-800">
                Quelle spécialité aimerais-tu explorer en premier ?
                <select required value={preference} onChange={event => setPreference(event.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2">
                  <option value="">Choisir une réponse</option>
                  {ENGINEERING_SPECIALTIES.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                  <option value="indecis">Je ne sais pas encore</option>
                </select>
              </label>
            )}
          </fieldset>
        )}
        <button type="submit" disabled={loading || disabled || ratings.some(note => !note) ||
          (participates && !hasSeenRanking && !preference)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {loading ? "Calcul en cours…" : "Voir les spécialités recommandées"}
        </button>
      </form>
      {recorded && <p role="status" className="mt-3 text-sm text-slate-700">Ta réponse a été enregistrée.</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {hasCurrentResult && results.length === 0 && <p role="status" className="mt-3 text-sm text-slate-600">
        {ratings.every(note => note === ratings[0])
          ? "Vous avez donné la même note à chaque activité. Comparez celles que vous aimeriez essayer en premier pour affiner votre choix."
          : "Vos réponses ne font ressortir aucune spécialité. Les projets présentés plus haut peuvent vous aider à comparer les parcours."}
      </p>}
      {results.length > 0 && (
        <div aria-live="polite" className="mt-4">
          <p className="text-sm text-slate-600">{usesModel
            ? "Pistes classées d’après les préférences apprises par le modèle. Essayez un projet pour affiner votre choix."
            : "Pistes classées selon la proximité entre vos intérêts et les activités de chaque spécialité. Essayez un projet pour affiner votre choix."}</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-900">
            {results.map(({ id }) => {
              const name = ENGINEERING_SPECIALTIES.find(specialty => specialty.id === id)?.name ?? id;
              const project = ENGINEERING_ORIENTATION_QUESTIONS.at(-1)?.options.find(option => option.specialty === id);
              return <li key={id}>
                <p className="font-semibold">{name}</p>
                {project && <p className="my-1 text-slate-600"><span className="font-medium">À essayer.</span> {project.detail}</p>}
                <button type="button" disabled={disabled} onClick={() => onChoose(id)}
                  className="font-semibold text-indigo-700">Garder cette piste</button>
              </li>;
            })}
          </ol>
        </div>
      )}
    </details>
  );
}
