"use client";

import React, { useMemo, useRef, useState } from "react";
import { GraduationCap, Search, ExternalLink } from "lucide-react";
import catalogue from "@/lib/bac-orientation.json";
import { BAC_TRACKS, latestAdmission, type BacTrack } from "@/lib/bacTracks";
import { bacInterestActivities, bacInterests, bacRiasecDomains, eligibleBacProgrammes, rankBacDomains, type BacProgramme } from "@/lib/bacRiasec";
import { riasecLevels, validRiasecRatings } from "@/lib/riasecQuestions";
import { cx } from "@/lib/utils";

const programmes: BacProgramme[] = catalogue.programmes;
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function BacOrientationExplorer({ track, score, average, isDark = false }: { track: BacTrack; score?: number; average?: number; isDark?: boolean }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(8);
  const [ratings, setRatings] = useState(() => bacInterests.map(() => ""));
  const [submittedRatings, setSubmittedRatings] = useState<number[]>([]);
  const [domainId, setDomainId] = useState("");
  const [consent, setConsent] = useState(false);
  const [preference, setPreference] = useState("");
  const [hasSeenRanking, setHasSeenRanking] = useState(false);
  const [feedback, setFeedback] = useState("");
  const formationsHeading = useRef<HTMLHeadingElement>(null);
  const eligible = useMemo(() => eligibleBacProgrammes(programmes, track, score), [track, score]);
  const recommendations = useMemo(() => rankBacDomains(eligible, submittedRatings).slice(0, 3), [eligible, submittedRatings]);
  const selectedDomain = recommendations.find(domain => domain.id === domainId);
  const visibleProgrammes = selectedDomain?.programmes ?? eligible;
  const groups = useMemo(() => {
    const result = new Map<string, BacProgramme[]>();
    const search = normalize(query.trim());
    for (const programme of visibleProgrammes) {
      if (!normalize(`${programme.name} ${programme.institution} ${programme.code}`).includes(search)) continue;
      const entries = result.get(programme.institution) ?? [];
      entries.push(programme);
      result.set(programme.institution, entries);
    }
    return [...result.entries()].sort(([a], [b]) => a.localeCompare(b, "ar"));
  }, [visibleProgrammes, query]);
  const trackName = BAC_TRACKS.find(item => item.id === track)?.name;
  const surface = isDark ? "border-slate-600 bg-slate-900 text-slate-100" : "border-slate-200 bg-white text-slate-900";
  const muted = isDark ? "text-slate-300" : "text-slate-600";
  const accent = isDark ? "text-indigo-300" : "text-indigo-700";

  async function recommend() {
    const answers = ratings.map(Number);
    if (!validRiasecRatings(answers) || (!hasSeenRanking && consent && !preference)) return;
    const share = !hasSeenRanking && consent;
    setSubmittedRatings(answers);
    setHasSeenRanking(true);
    if (!share) return;
    try {
      const response = await fetch("/api/student/riasec/bac", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consent: true, track, ratings: answers, preference }),
      });
      if (!response.ok) throw new Error();
      setFeedback("Votre contribution a été enregistrée.");
    } catch {
      setFeedback("Votre contribution n’a pas pu être enregistrée.");
    }
  }

  return <section aria-label="Explorer les études supérieures en Tunisie" className={cx("mt-6 rounded-2xl border p-4 sm:p-5", isDark ? "border-slate-700 bg-slate-800" : "border-indigo-100 bg-slate-50")}>
    <div className={cx("flex items-center gap-2", accent)}><GraduationCap size={22} /><h3 className="font-bold">Après un bac {trackName}</h3></div>
    <p className={cx("mt-2 text-sm", muted)}>{score === undefined ? "Explorez les facultés, instituts et écoles ainsi que leurs spécialités, même sans connaître votre moyenne ni votre score." : `Moyenne : ${average?.toLocaleString("fr-TN")} / 20 · Score saisi : ${score.toLocaleString("fr-TN")}. Voici les formations de votre parcours dont le dernier score publié est inférieur ou égal au vôtre.`}</p>
    {score !== undefined && <p className={cx("mt-2 text-xs leading-relaxed", muted)}>Présélection indicative selon le score saisi. Le seuil utilisé est le plus récent disponible pour chaque formation (2026, sinon 2025, 2024 ou 2023). Les formations sans score publié sont exclues. La moyenne est enregistrée dans votre profil ; elle ne remplace pas le score T spécifique à chaque filière.</p>}
    <p className={cx("mt-3 rounded-xl p-3 text-xs leading-relaxed", isDark ? "bg-indigo-950 text-indigo-200" : "bg-indigo-50 text-indigo-800")}>Les scores correspondent au dernier candidat orienté pour votre section, au tour principal de chaque année. Ce sont des scores d’orientation, pas des moyennes sur 20. Ils servent de repères et ne garantissent pas une admission. « Non publié » signifie qu’aucun score n’est renseigné dans cette source pour cette année.</p>
    <section className={cx("mt-5 border-t pt-4", isDark ? "border-slate-700" : "border-slate-200")}>
      <h4 className={cx("text-sm font-semibold", accent)}>Qu’aimeriez-vous faire après un bac {trackName} ?</h4>
      <p className={cx("mt-1 text-sm", muted)}>Indiquez à quel point chaque activité vous tente. Nous repérerons les domaines qui vous correspondent parmi les formations accessibles depuis votre section{score === undefined ? "." : " et compatibles avec le score saisi."}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {bacInterestActivities[track].map((activity, index) => (
          <label key={activity} className="flex flex-col justify-between gap-1 text-sm">
            <span className={cx("font-medium", muted)}>{activity}</span>
            <select value={ratings[index]} className={cx("mt-1 block w-full rounded-lg border p-2", surface)} onChange={event => {
              const note = event.target.value;
              setRatings(previous => previous.map((value, position) => position === index ? note : value));
              setSubmittedRatings([]);
              setDomainId("");
            }}>
              <option value="">Choisir votre niveau d’intérêt</option>
              {riasecLevels.map((level, position) => <option key={level} value={position + 1}>{position + 1} · {level}</option>)}
            </select>
          </label>
        ))}
      </div>
      {!hasSeenRanking && (
        <fieldset className="mt-3 space-y-2">
          <label className={cx("flex items-start gap-2 text-sm", muted)}>
            <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} className="mt-1" />
            J’accepte de partager ma section, mes six réponses et mon domaine préféré pour évaluer les recommandations. Ces réponses sont enregistrées sans mon nom, mon e-mail ni mon score d’orientation.
          </label>
          {consent && (
            <label className="block text-sm">
              Quel domaine aimeriez-vous explorer en premier ?
              <select value={preference} onChange={event => setPreference(event.target.value)}
                className={cx("mt-1 block w-full rounded-lg border p-2", surface)}>
                <option value="">Choisir une réponse</option>
                {bacRiasecDomains.map(domain => <option key={domain.id} value={domain.id}>{domain.name}</option>)}
                <option value="indecis">Je ne sais pas encore</option>
              </select>
            </label>
          )}
        </fieldset>
      )}
      <button type="button" disabled={ratings.some(note => !note) || (!hasSeenRanking && consent && !preference)} onClick={recommend}
        className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        Voir les domaines recommandés
      </button>
      {feedback && <p role="status" className={cx("mt-2 text-sm", muted)}>{feedback}</p>}
      <div aria-live="polite">
        {submittedRatings.length > 0 && (recommendations.length ? (
          <ol className="mt-3 list-decimal space-y-4 pl-5 text-sm">
            {recommendations.map(domain => (
              <li key={domain.id}>
                <h4 className="font-semibold">{domain.name}</h4>
                <p className={muted}>Intérêts en commun · {domain.sharedInterests.join(" · ")}</p>
                <p className={cx("my-1", muted)}><span className="font-medium">À essayer.</span> {domain.activity}</p>
                <button type="button" aria-pressed={domain.id === domainId}
                  aria-label={`Voir les formations du domaine ${domain.name}`}
                  className={cx("text-left font-semibold underline", accent)} onClick={() => {
                  setDomainId(domain.id);
                  setQuery("");
                  setLimit(8);
                  requestAnimationFrame(() => formationsHeading.current?.focus());
                }}>Voir {domain.programmes.length} {domain.programmes.length === 1 ? "formation" : "formations"}</button>
              </li>
            ))}
          </ol>
        ) : <p className={cx("mt-3 text-sm", muted)}>{submittedRatings.every(note => note === submittedRatings[0])
          ? "Vos notes sont identiques. Comparez deux activités que vous aimeriez essayer, puis ajustez vos réponses si une préférence se dégage. Vous pouvez aussi explorer le catalogue ci-dessous."
          : "Aucun domaine disponible ne correspond suffisamment à vos intérêts. Explorez le catalogue ci-dessous pour repérer les formations qui vous attirent."}</p>)}
      </div>
    </section>
    <h4 tabIndex={-1} ref={formationsHeading} className={cx("mt-4 text-sm font-semibold", accent)}>
      {selectedDomain ? `Formations · ${selectedDomain.name}` : "Formations de votre section"}
    </h4>
    {selectedDomain && <p className={cx("mt-1 text-sm", muted)}>
      Ouvrez deux établissements, puis consultez le programme et les conditions d’accès des formations qui vous intéressent.{" "}
      <button type="button" className={cx("underline", accent)} onClick={() => { setDomainId(""); setLimit(8); }}>Afficher tous les domaines</button>
    </p>}
    <label className={cx("mt-4 flex items-center gap-2 rounded-xl border px-3 py-2", surface)}>
      <Search size={16} className="shrink-0 text-slate-400" />
      <input value={query} onChange={event => { setQuery(event.target.value); setLimit(8); }} aria-label="Rechercher un établissement, une spécialité ou un code" placeholder="Établissement, spécialité ou code (arabe)…" className="w-full min-w-0 bg-transparent text-sm outline-none" />
    </label>
    <p role="status" className={cx("my-3 text-xs", muted)}>{groups.length} établissements · {groups.reduce((total, [, entries]) => total + entries.length, 0)} formations · Guide {catalogue.edition}</p>
    <div className="space-y-3">
      {groups.slice(0, limit).map(([institution, entries]) => <details key={institution} className={cx("rounded-xl border p-3", surface)}>
        <summary className="cursor-pointer text-sm font-semibold"><bdi lang="ar">{institution}</bdi> <span className={cx("text-xs font-normal", muted)}>({entries.length} spécialités)</span></summary>
        <div className="mt-3 space-y-4">{entries.map(programme => {
          const scores = programme.tracks[track]!;
          const admission = latestAdmission(scores);
          return <article key={programme.code} className={cx("border-t pt-3", isDark ? "border-slate-700" : "border-slate-100")}>
            <div className="flex flex-wrap items-start justify-between gap-2"><h4 className="text-sm font-medium"><bdi lang="ar">{programme.name}</bdi></h4><span className={cx("text-xs", muted)}>Code {programme.code}</span></div>
            {score !== undefined && admission && <p className="mt-2 text-xs font-medium text-emerald-700">Repère {admission.year} : {admission.score.toLocaleString("fr-TN")} · Écart avec votre score : +{(score - admission.score).toLocaleString("fr-TN", { maximumFractionDigits: 2 })} points</p>}
            <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{[2026, 2025, 2024, 2023].map(year => <div key={year} className={cx("rounded-lg p-2", isDark ? "bg-slate-800" : "bg-slate-50")}><dt className={cx("text-xs", muted)}>{year}</dt><dd className={cx("text-sm font-semibold", accent)}>{scores[String(year)] == null ? <span className={cx("text-xs font-normal", muted)}>Non publié</span> : scores[String(year)]!.toLocaleString("fr-TN", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</dd></div>)}</dl>
            <a href={`https://www.reviserbac.tn/orientation/code/${programme.code}`} target="_blank" rel="noreferrer" className={cx("mt-2 inline-flex items-center gap-1 text-xs underline", accent)}>Détails et conditions d’accès <ExternalLink size={12} /></a>
          </article>;
        })}</div>
      </details>)}
      {groups.length === 0 && <p className={cx("py-4 text-sm", muted)}>{query.trim()
        ? "Aucun résultat pour cette recherche. Essayez un nom en arabe ou un code de formation."
        : score === undefined
          ? "Aucune formation répertoriée pour cette section."
          : "Aucune formation ne correspond au score saisi d’après les seuils publiés."}</p>}
    </div>
    {groups.length > limit && <button type="button" onClick={() => setLimit(value => value + 8)} className={cx("mt-3 rounded-xl border px-4 py-2 text-sm font-semibold", surface, accent)}>Afficher plus d’établissements</button>}
    <p className={cx("mt-4 text-xs leading-relaxed", muted)}>Intitulés conservés dans la langue du guide. Données consultées le {new Date(`${catalogue.retrievedAt}T12:00:00Z`).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })} : <a className="underline" href={catalogue.source} target="_blank" rel="noreferrer">ReviserBac</a>, d’après les publications du ministère. <a className="underline" href={catalogue.officialScores} target="_blank" rel="noreferrer">Liste ministérielle 2026 (copie PDF)</a> · <a className="underline" href="https://www.orientation.tn" target="_blank" rel="noreferrer">Portail officiel</a>.</p>
  </section>;
}
