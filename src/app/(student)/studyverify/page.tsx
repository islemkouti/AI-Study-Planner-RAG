"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Btn, Card } from "@/components/ui";
import { useTheme } from "@/components/ThemeProvider";
import { subjectsForProfile } from "@/lib/studyProfiles";
import { useSession } from "@/lib/useSession";
import { EvidenceInspector, InspectorDemo } from "./EvidenceInspector";

const inspectorEnabled = process.env.NEXT_PUBLIC_EVIDENCE_INSPECTOR === "1";

type Reference = { document: string; document_id: string; passage_id: string; quote: string; page?: number; location?: string };
type Passage = { id: string; text: string; page?: number; location?: string };
type Finding = { topic: string; category: string; explanation: string; citations: Reference[]; suggested_minutes?: number };
type Analysis = { document_count: number; compared_pairs: number; findings: Finding[] };
type Turn = { question: string; answer: string; citations: Reference[]; reason?: string; status?: "answered" | "insufficient_evidence" | "clarify" };
const categories: Record<string, string> = {
  contradiction: "Contradiction", compatible: "Information compatible",
  context_difference: "Divergence de contexte", potentially_outdated: "Information potentiellement dépassée",
  insufficient_evidence: "Preuves insuffisantes",
};

export default function StudyVerifyPage() {
  const { user } = useSession();
  const { isDark } = useTheme();
  const [subject, setSubject] = useState("");
  const subjects = user ? subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty) : [];
  const selected = subjects.find(item => item.id === subject) ?? subjects[0];
  return <div className="mx-auto max-w-5xl space-y-5">
    <h1 className="text-2xl font-bold">StudyVerify RAG</h1>
    {inspectorEnabled && <InspectorDemo />}
    <label className="block text-sm font-medium">Matière
      <select className="ml-3 rounded-lg border border-slate-300 bg-transparent p-2"
        value={selected?.id ?? ""} onChange={event => setSubject(event.target.value)}>
        {subjects.map(item => <option className="text-slate-900" key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
    <p className="text-sm opacity-80">Les matières proposées correspondent à ton niveau et à ta spécialité.</p>
    {user && selected && <Workspace key={`${user.id}:${selected.id}`} subject={selected.id} subjectName={selected.name} isDark={isDark} />}
  </div>;
}

function Workspace({ subject, subjectName, isDark }: { subject: string; subjectName: string; isDark: boolean }) {
  const [documents, setDocuments] = useState<{ id: string; name: string }[]>([]);
  const [preview, setPreview] = useState<Passage[]>([]);
  const [analysis, setAnalysis] = useState<Analysis>();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [proposal, setProposal] = useState<Finding>();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const comparableFindings = analysis?.findings.filter(item => item.category !== "insufficient_evidence") ?? [];
  const url = (action: string) => `/api/student/studyverify/${action}?subject=${encodeURIComponent(subject)}`;

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      const response = await fetch(`/api/student/studyverify/workspace?subject=${encodeURIComponent(subject)}`, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail ?? "Chargement impossible.");
      return data;
    };
    setBusy("Chargement des documents…");
    void load().then(data => {
      if (controller.signal.aborted) return;
      setDocuments(data.documents);
      setAnalysis(data.analysis ?? undefined);
    }).catch(error => { if (!controller.signal.aborted) setError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setBusy(""); });
    return () => controller.abort();
  }, [subject]);

  async function request<T>(action: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url(action), options);
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Requête invalide.");
    return data;
  }

  async function run(label: string, action: () => Promise<void>) {
    setBusy(label);
    setError("");
    try { await action(); } catch (err) { setError(err instanceof Error ? err.message : "Opération impossible."); }
    finally { setBusy(""); }
  }

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const files = new FormData(form).getAll("files").filter((file): file is File => file instanceof File && file.size > 0);
    if (!files.length) return;
    form.reset();
    setSelectedFiles([]);
    void run("Import en cours…", async () => {
      setAnalysis(undefined);
      setTurns([]);
      setProposal(undefined);
      const failures: string[] = [];
      for (const file of files) {
        const payload = new FormData();
        payload.append("file", file);
        try {
          const record = await request<{ document_id: string; document: string }>("upload", { method: "POST", body: payload });
          setDocuments(current => [...current, { id: record.document_id, name: record.document }]);
        } catch (err) {
          failures.push(`${file.name} — ${err instanceof Error ? err.message : "Import impossible."}`);
        }
      }
      if (failures.length) setError(failures.join("\n"));
    });
  }

  function remove(id: string) {
    void run("Suppression…", async () => {
      await request(`documents/${id}`, { method: "DELETE" });
      setDocuments(current => current.filter(item => item.id !== id));
      setPreview([]);
      setAnalysis(undefined);
      setTurns([]);
      setProposal(undefined);
    });
  }

  function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const question = String(new FormData(form).get("question") ?? "").trim();
    if (!question) return;
    void run("Recherche de la réponse…", async () => {
      const answer = await request<Omit<Turn, "question">>("ask", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, mode: "hybrid" }),
      });
      setTurns(current => [...current, { question, ...answer }]);
      form.reset();
    });
  }

  function schedule(event: FormEvent<HTMLFormElement>, finding: Finding) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void run("Enregistrement de la séance…", async () => {
      await request("plan", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: fields.get("title"), description: fields.get("description"),
          start: `${fields.get("date")}:00Z`, minutes: Number(fields.get("minutes")),
          priority: fields.get("priority"), sources: finding.citations.map(ref => ref.document_id),
        }),
      });
      setProposal(undefined);
      setSaved(true);
    });
  }

  const citationList = (citations: Reference[]) => <ul className="space-y-2 text-sm">
    {citations.map((ref, index) => <li key={`${ref.document_id}-${ref.passage_id}-${index}`}>
      <a className="font-medium underline" href={url(`documents/${ref.document_id}`)} target="_blank" rel="noreferrer">
        [{index + 1}] {ref.document} · {ref.page ? `page ${ref.page}` : ref.location}
      </a>
      <blockquote className="mt-1 border-l-2 border-indigo-400 pl-3">{ref.quote}</blockquote>
    </li>)}
  </ul>;

  const input = "w-full rounded-lg border border-slate-300 bg-transparent p-2 text-sm";
  return <>
    {busy && <p role="status">{busy}</p>}
    {error && <p role="alert" className="whitespace-pre-line text-red-600">{error}</p>}
    {saved && <p role="status">Séance enregistrée. <a href="/calendar" className="underline">Ouvrir mon planning</a></p>}
    <Card isDark={isDark} className="space-y-4 p-5">
      <h2 className="font-semibold">Mes documents</h2>
      <form onSubmit={upload} className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium focus-within:ring-2 focus-within:ring-indigo-500">
          <span>Choisir des fichiers</span>
          <input type="file" name="files" accept=".pdf,.docx,.txt" multiple disabled={!!busy} className="sr-only"
            onChange={event => setSelectedFiles(Array.from(event.currentTarget.files ?? [], file => file.name))} />
        </label>
        <span className="break-all text-sm" aria-live="polite">{selectedFiles.join(", ") || "Aucun fichier sélectionné"}</span>
        <Btn type="submit" disabled={!!busy || !selectedFiles.length}>Importer</Btn>
      </form>
      <p className="text-sm opacity-80">Choisis un support de la matière « {subjectName} » au format PDF, DOCX ou TXT.</p>
      <p className="text-sm opacity-80">Les questions et analyses envoient les extraits utiles au moteur de génération configuré.</p>
      {!documents.length && <p className="text-sm">Aucun document dans cette matière.</p>}
      <ul className="space-y-2">{documents.map(item => <li key={item.id} className="flex flex-wrap items-center gap-3 text-sm">
        <span>{item.name} · Indexé</span>
        <Btn variant="secondary" size="sm" disabled={!!busy} onClick={() => void run("Chargement…", async () => {
          setPreview(await request(`documents/${item.id}`));
        })}>Consulter</Btn>
        <Btn variant="secondary" size="sm" disabled={!!busy} onClick={() => {
          if (window.confirm(`Supprimer « ${item.name} » ?`)) remove(item.id);
        }}>Supprimer</Btn>
      </li>)}</ul>
      {!!preview.length && <div className="max-h-64 space-y-2 overflow-auto rounded-lg border p-3">
        <Btn variant="secondary" size="sm" onClick={() => setPreview([])}>Fermer</Btn>
        {preview.map(passage => <p key={passage.id} className="whitespace-pre-wrap text-sm">
          <strong>{passage.page ? `Page ${passage.page}` : passage.location} </strong>{passage.text}
        </p>)}
      </div>}
    </Card>
    <Card isDark={isDark} className="space-y-4 p-5">
      <h2 className="font-semibold">Analyse intelligente</h2>
      <Btn disabled={!!busy || documents.length < 2} onClick={() => void run("Comparaison en cours…", async () => {
        setProposal(undefined);
        setAnalysis(await request("analyze", { method: "POST" }));
      })}>Analyser les documents</Btn>
      {documents.length < 2 && <p className="text-sm opacity-80">Importe au moins deux documents dans cette matière pour les comparer.</p>}
      {analysis && <div className="space-y-1 text-sm">
        <p>{analysis.document_count} documents dans le corpus · {analysis.compared_pairs} paires examinées</p>
        {comparableFindings.length ? <p>
          {comparableFindings.filter(item => item.category === "contradiction").length} contradictions parmi les paires comparables
          {" · "}{comparableFindings.filter(item => item.category === "potentially_outdated").length} informations potentiellement dépassées
        </p> : <p role="status">
          Aucune affirmation comparable trouvée dans les passages examinés. Pour rechercher une contradiction, choisis deux supports sur la même notion.
        </p>}
      </div>}
      {comparableFindings.map((finding, index) => <article key={index} className="space-y-2 rounded-lg border p-3">
        <h3 className="font-semibold">{finding.topic} · {categories[finding.category]}</h3>
        <p>{finding.explanation}</p>
        {citationList(finding.citations)}
        {finding.suggested_minutes && proposal !== finding && <Btn variant="secondary" size="sm" disabled={!!busy}
          onClick={() => { setSaved(false); setProposal(finding); }}>Ajouter au planning</Btn>}
        {proposal === finding && <form className="space-y-2" onSubmit={event => schedule(event, finding)}>
          <label className="block text-sm">Titre <input className={input} name="title" required maxLength={120} defaultValue={`Réviser ${finding.topic}`.slice(0, 120)} /></label>
          <label className="block text-sm">Description <textarea className={input} name="description" required maxLength={1000} defaultValue={finding.explanation} /></label>
          <label className="block text-sm">Date et heure (UTC) <input className={input} name="date" type="datetime-local" required /></label>
          <label className="block text-sm">Durée en minutes <input className={input} name="minutes" type="number" min={5} max={120} defaultValue={finding.suggested_minutes} required /></label>
          <label className="block text-sm">Priorité <select className={input} name="priority" defaultValue="normale">
            <option className="text-slate-900">normale</option><option className="text-slate-900">haute</option><option className="text-slate-900">basse</option>
          </select></label>
          <div className="flex gap-2"><Btn type="submit" disabled={!!busy}>Confirmer la séance</Btn>
            <Btn variant="secondary" disabled={!!busy} onClick={() => setProposal(undefined)}>Annuler</Btn></div>
        </form>}
      </article>)}
    </Card>
    <Card isDark={isDark} className="space-y-4 p-5">
      <h2 className="font-semibold">Ask My Courses</h2>
      <form className="space-y-2" onSubmit={ask}>
        <label className="block text-sm">Question <input className={input} name="question" required maxLength={500} /></label>
        <Btn type="submit" disabled={!!busy || !documents.length}>Poser la question</Btn>
        {!documents.length && <p className="text-sm opacity-80">Importe un document pour poser une question sur son contenu.</p>}
      </form>
      {turns.map((turn, index) => <article key={index} className="space-y-3 rounded-lg border p-3">
        <h3 className="font-semibold">{turn.question}</h3>
        <p className="whitespace-pre-line">{turn.answer}</p>
        {citationList(turn.citations)}
        {inspectorEnabled && <EvidenceInspector turn={turn} load={id => request<Passage[]>(`documents/${id}`)} />}
      </article>)}
    </Card>
  </>;
}
