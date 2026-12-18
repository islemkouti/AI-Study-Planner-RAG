"use client";

import { useState } from "react";
import { GraduationCap } from "lucide-react";
import BacOrientationExplorer from "@/components/pages/BacOrientationExplorer";
import { Card } from "@/components/ui";
import { BAC_TRACKS, type BacTrack } from "@/lib/bacTracks";
import { engineeringCatalogue } from "@/lib/engineeringCurriculum";
import { ENGINEERING_SPECIALTIES } from "@/lib/engineeringSpecialties";
import { cx, domainColors } from "@/lib/utils";

export default function AdminOrientationPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const [profile, setProfile] = useState<"bac" | "ingenieur">("bac");
  const [track, setTrack] = useState<BacTrack>(BAC_TRACKS[0].id);
  const [year, setYear] = useState(1);
  const [specialty, setSpecialty] = useState("");
  const specialties = ENGINEERING_SPECIALTIES.filter(item => !specialty || item.id === specialty);
  const border = isDark ? "border-slate-700" : "border-slate-200";
  const field = cx("mt-1 block w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500",
    isDark ? "border-slate-600 bg-slate-900" : "border-slate-200 bg-white");

  return (
    <div className="mx-auto max-w-5xl space-y-5" style={{ color: dc.text }}>
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Orientation</h1>
        <p className="mt-1 text-sm" style={{ color: dc.muted }}>Consultez les formations et spécialités proposées aux étudiants selon leur parcours.</p>
      </header>

      <Card isDark={isDark} className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Parcours d’orientation">
          {(["bac", "ingenieur"] as const).map(item => (
            <button key={item} type="button" aria-pressed={profile === item} onClick={() => setProfile(item)} className={cx(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
              profile === item ? "bg-indigo-600 text-white" : isDark ? "bg-slate-700" : "bg-slate-100",
            )}>
              <GraduationCap size={16} aria-hidden="true" /> {item === "bac" ? "Baccalauréat" : "Cycle ingénieur"}
            </button>
          ))}
        </div>
        {profile === "bac" ? (
          <label className="block max-w-sm text-sm font-medium">Section du baccalauréat
            <select value={track} className={field} onChange={event => {
              const selected = BAC_TRACKS.find(item => item.id === event.target.value);
              if (selected) setTrack(selected.id);
            }}>
              {BAC_TRACKS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">Niveau
              <select value={year} className={field} onChange={event => { setYear(Number(event.target.value)); setSpecialty(""); }}>
                <option value={1}>1re année · Tronc commun</option>
                <option value={2}>2e année</option>
                <option value={3}>3e année</option>
              </select>
            </label>
            <label className="text-sm font-medium">{year === 1 ? "Spécialité à explorer" : "Spécialité"}
              <select value={specialty} className={field} onChange={event => setSpecialty(event.target.value)}>
                <option value="">Toutes les spécialités</option>
                {ENGINEERING_SPECIALTIES.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          </div>
        )}
      </Card>

      {profile === "bac" ? (
        <BacOrientationExplorer key={track} track={track} isDark={isDark} />
      ) : (
          <section aria-labelledby="orientation-specialties" className="space-y-3">
            <div>
              <h2 id="orientation-specialties" className="text-lg font-semibold">{year === 1 ? "Spécialités proposées après le tronc commun" : `Programme de ${year}e année`}</h2>
              <p className="mt-1 text-sm" style={{ color: dc.muted }}>
                {year === 1 ? "Le questionnaire aide à choisir une spécialité." : "Les étudiants de ce niveau choisissent leur spécialité directement, sans questionnaire."}
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {specialties.map(item => {
                const Icon = item.icon;
                const subjects = year === 1 ? [] : (engineeringCatalogue(year, item.id)?.subjects ?? []);
                return (
                  <Card key={item.id} isDark={isDark} className="space-y-4 p-5">
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-500/10" style={{ color: isDark ? dc.text : item.color }}><Icon size={19} aria-hidden="true" /></span>
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="mt-1 text-sm" style={{ color: dc.muted }}>{item.description}</p>
                      </div>
                    </div>
                    {year === 1 ? (
                      <div className={cx("border-t pt-3 text-sm", border)}>
                        <h4 className="mb-1 font-medium">Débouchés</h4>
                        <p style={{ color: dc.muted }}>{item.careers}</p>
                      </div>
                    ) : (
                      <div className={cx("border-t pt-3 text-sm", border)}>
                        <h4 className="mb-2 font-medium">Matières du niveau</h4>
                        {subjects.length ? <ul className="space-y-1.5" style={{ color: dc.muted }}>
                          {subjects.map(subject => <li key={subject.id} className="flex justify-between gap-3"><span>{subject.name}</span><span className="shrink-0 text-xs">{subject.chapters} chap.</span></li>)}
                        </ul> : <p style={{ color: dc.muted }}>Aucune matière configurée.</p>}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </section>
      )}
    </div>
  );
}
