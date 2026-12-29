"use client";

import { useState } from "react";

type Reference = { source?: string; document: string; document_id: string; passage_id: string; quote: string; page?: number; location?: string };
type Passage = { id: string; text: string; page?: number; location?: string };
type Evidence = {
  status?: "answered" | "insufficient_evidence" | "clarify";
  answer: string;
  citations: Reference[];
  reason?: string;
};
type Check = { issue?: string; passage?: Passage };

export function verifyPassage(ref: Reference, passages: Passage[]): Check {
  const passage = passages.find(p => p.id === ref.passage_id);
  if (!passage) return { issue: "Passage introuvable." };
  if ((ref.page != null && passage.page !== ref.page) || (ref.location && passage.location !== ref.location))
    return { issue: "Localisation différente.", passage };
  if (!ref.quote.trim() || !passage.text.includes(ref.quote))
    return { issue: "Citation absente du passage indiqué.", passage };
  return { passage };
}

export function problems(turn: Evidence) {
  const issues: string[] = [];
  if (turn.status === "answered" && !turn.citations.length) issues.push("Réponse sans citation.");
  if (turn.status === "insufficient_evidence" && turn.citations.length) issues.push("Abstention avec citation.");
  const ids = turn.citations.map(ref => ref.source);
  if (new Set(ids).size !== ids.length) issues.push("Identifiant de citation répété.");
  for (const ref of turn.citations) {
    if (!ref.source || !ref.document_id || !ref.passage_id || !ref.quote.trim()) issues.push("Référence incomplète.");
    if (!turn.answer.includes("[" + ref.source + "]")) issues.push("Référence non reliée à la réponse.");
  }
  for (const id of Array.from(turn.answer.matchAll(/\[(\d+)\]/g), match => match[1])) {
    if (!ids.includes(id)) issues.push("Renvoi [" + id + "] absent des sources.");
  }
  return issues;
}

export function EvidenceInspector({ turn, load, demo = false }: {
  turn: Evidence; load: (id: string) => Promise<Passage[]>; demo?: boolean;
}) {
  const [checks, setChecks] = useState<Check[]>();
  const [busy, setBusy] = useState(false);
  const issues = [...problems(turn), ...(checks ?? []).flatMap(c => c.issue ? [c.issue] : [])];
  const status = issues.length ? "Anomalie détectée" : checks?.length ? "Présence textuelle vérifiée" :
    turn.citations.length ? "Passages à vérifier" : "Aucune citation à contrôler";
  async function verify() {
    setBusy(true);
    const cache = new Map<string, Passage[]>();
    const results: Check[] = [];
    for (const ref of turn.citations) {
      try {
        if (!cache.has(ref.document_id)) cache.set(ref.document_id, await load(ref.document_id));
        results.push(verifyPassage(ref, cache.get(ref.document_id) ?? []));
      } catch {
        results.push({ issue: "Source indisponible. Vérification impossible." });
      }
    }
    setChecks(results);
    setBusy(false);
  }
  return <details open={demo} className="my-3 rounded-xl border border-slate-400/50 p-4 text-sm">
    <summary className="cursor-pointer font-semibold">Vérification documentaire · Evidence Inspector</summary>
    <div className="mt-3 space-y-3">
      <p className="text-xs uppercase tracking-wider">{demo ? "Démonstration fictive · aucune génération" : "StudyVerify · recherche hybride"}</p>
      <p><strong>{{ answered: "Réponse", insufficient_evidence: "Abstention", clarify: "Clarification" }[turn.status!] ?? "Action non fournie"}</strong> — {turn.answer}</p>
      {(turn.status === "insufficient_evidence" || turn.status === "clarify") && <p>{turn.reason ?? "Le moteur indique que les preuves sont insuffisantes. Motif précis indisponible."}</p>}
      {turn.citations.length > 0 && <p>Le contrôle compare le texte et sa localisation. Il ne confirme pas le sens de la réponse. Vérifiez chaque affirmation dans le passage complet.</p>}
      <p role="status" className="font-medium">{status}</p>
      {issues.length > 0 && <ul className="list-disc pl-5">{issues.map((m,i) => <li key={i}>{m}</li>)}</ul>}
      {turn.citations.map((ref,i) => <section key={i} className="space-y-2 rounded-lg bg-slate-400/10 p-3">
        <strong>[{ref.source}] {ref.document} · {ref.page ? "page " + ref.page : ref.location}</strong>
        <p className="break-all font-mono text-xs">{ref.document_id} / {ref.passage_id}</p>
        <blockquote className="border-l-2 border-teal-500 pl-3">{ref.quote}</blockquote>
        {checks?.[i] && <p>{checks[i].issue ?? "Extrait exact à cette localisation."}</p>}
        {checks?.[i]?.passage && <details><summary className="cursor-pointer">Lire le passage complet</summary>
          <p className="whitespace-pre-wrap break-words">{checks[i].passage?.text}</p></details>}
      </section>)}
      {!!turn.citations.length && <button className="rounded-lg bg-teal-800 px-3 py-2 text-white" type="button" disabled={busy} onClick={verify}>
        {busy ? "Contrôle en cours…" : "Vérifier les passages"}
      </button>}
      <p className="text-xs">Fidélité sémantique non vérifiée. Un extrait exact peut ne pas justifier l’affirmation.</p>
    </div>
  </details>;
}

export function InspectorDemo() {
  const [mode, setMode] = useState("exact");
  const ref = { source: "1", document: "Navette Ocre", document_id: "demo", passage_id: "p1", page: 1, quote: mode === "wrong" ? "Départ à 14 h." : "Départ à midi." };
  const turn: Evidence = mode === "refusal" ? { status: "insufficient_evidence", answer: "Le tarif est inconnu.", reason: "Aucun passage sur le prix.", citations: [] } :
    { status: "answered", answer: mode === "wrong" ? "Départ à 14 h [1]." : "La navette part à midi [1].", citations: [ref] };
  return <div className="rounded-xl border p-4">
    <p className="mb-2 text-sm">Configuration illustrée · C0 · MiniLM + BM25 · RRF D10 · CT1 · Qwen2.5:1.5b · P1 + R12. Données fictives, sans exécution du modèle.</p>
    <label>Exemple fictif <select className="rounded border bg-transparent p-2" value={mode} onChange={event => setMode(event.target.value)}>
      <option value="exact">Citation exacte</option><option value="wrong">Citation erronée</option><option value="refusal">Abstention</option>
    </select></label>
    <EvidenceInspector key={mode} demo turn={turn} load={async () => [{ id: "p1", page: 1, text: "Navette Ocre. Départ à midi." }]} />
  </div>;
}
