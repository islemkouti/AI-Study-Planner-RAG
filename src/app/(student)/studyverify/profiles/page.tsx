"use client";
import { useState } from "react";
import { subjectsForProfile } from "@/lib/studyProfiles";
import { useSession } from "@/lib/useSession";

type Result = {
  profile: string;
  prediction: { action: string; text: string; citations: string[] };
  issues: string[];
  sources: Record<string, {document: string; id: string; text: string}>;
};
export default function Profiles() {
  const { user } = useSession();
  const subjects = user ? subjectsForProfile(user.studyProfile, user.studyYear, user.bacTrack, user.specialty) : [];
  const [profile,setProfile] = useState("B1");
  const [result,setResult] = useState<Result>();
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  return <main className="mx-auto max-w-3xl space-y-5 p-6">
    <h1 className="text-2xl font-bold">StudyVerify · Profils locaux</h1>
    <a href="/studyverify" className="underline">Importer des documents ou utiliser le moteur historique</a>
    <form className="space-y-4" onChange={()=>{setResult(undefined);setMessage("")}} onSubmit={async event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      setBusy(true);setMessage("");setResult(undefined);
      try {
        const r=await fetch("/api/student/studyverify/profile?subject="+encodeURIComponent(String(data.get("subject"))),
          {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({profile,question:data.get("question")})});
        if(!r.ok) throw Error();
        setResult(await r.json());
      } catch {setMessage("Profil indisponible. Vérifiez la session, le backend local et Ollama.")}
      finally {setBusy(false)}
    }}>
      <fieldset disabled={busy} className="grid gap-4">
        <label>Matière <select name="subject" required>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>Profil <select value={profile} onChange={e=>setProfile(e.target.value)}>
          <option value="B0">B0 · Sans recherche</option><option value="B1">B1 · Vectoriel provisoire</option>
          <option value="B3">B3 · Hybride P0</option><option value="D10">D10 · Fusion à profondeur 10</option>
          <option>CT1-P1-R12</option></select></label>
        {profile==="CT1-P1-R12" && <strong>Expérimental · 11 réponses indues sur 14 cas sans réponse dans DEV.</strong>}
        <textarea required maxLength={500} aria-label="Question" name="question" placeholder="Votre question" className="rounded-lg border p-3"/>
        <button className="rounded-lg bg-teal-800 p-3 text-white" disabled={!subjects.length}>{busy?"Analyse locale…":"Interroger ce profil"}</button>
      </fieldset>
    </form>
    <p role="status">{message}</p>
    {result && <article className="space-y-3"><b>{result.profile} · {result.prediction.action}</b>
      <p>{result.prediction.text}</p><p>Références indiquées · {result.prediction.citations.join(", ")||"aucune"}</p>
      <p>Fidélité non vérifiée. {result.issues.join(", ")}</p>
      {Object.entries(result.sources).map(([id,s])=><details key={id}><summary>{id} · {s.document} · {s.id}</summary>{s.text}</details>)}
    </article>}
  </main>;
}
