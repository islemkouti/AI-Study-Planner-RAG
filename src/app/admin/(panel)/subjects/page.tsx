"use client";

import { useState } from "react";
import AdminSubjectsPage from "@/components/admin/AdminSubjectsPage";
import { RevisionLibrary } from "@/components/pages/LibraryPage";
import { useTheme } from "@/components/ThemeProvider";
import { ADMIN_STUDENT_LEVEL_GROUPS } from "@/lib/adminStudentPath";
import { quizAudienceProfile } from "@/lib/quizzes/audiences";
import { Btn, Card } from "@/components/ui";
import { cx } from "@/lib/utils";

export default function Page() {
  const { isDark } = useTheme();
  const [view, setView] = useState<"revision" | "catalogue">("revision");
  const [audience, setAudience] = useState("ingenieur:1");
  const profile = quizAudienceProfile(audience);

  return <div className="space-y-5">
    <Card isDark={isDark} className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 p-4">
      <div role="group" aria-label="Affichage des matières" className="flex flex-wrap gap-2">
        <Btn size="sm" variant={view === "revision" ? "primary" : "secondary"} onClick={() => setView("revision")}>Espace de révision</Btn>
        <Btn size="sm" variant={view === "catalogue" ? "primary" : "secondary"} onClick={() => setView("catalogue")}>Catalogue des matières</Btn>
      </div>
      {view === "revision" && <label className={cx("grid w-full gap-1 text-sm font-semibold sm:w-auto", isDark ? "text-slate-100" : "text-slate-900")}>
        Parcours étudiant
        <select value={audience} onChange={event => setAudience(event.target.value)}
          className={cx("min-w-0 rounded-lg border p-2 font-normal", isDark ? "border-slate-600 bg-slate-900" : "border-slate-200 bg-white")}>
          {ADMIN_STUDENT_LEVEL_GROUPS.map(group => <optgroup key={group.label} label={group.label}>
            {group.options.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
          </optgroup>)}
        </select>
      </label>}
    </Card>
    {view === "catalogue" ? <AdminSubjectsPage isDark={isDark} /> : profile &&
      <RevisionLibrary key={audience} isDark={isDark} profile={profile} audience={audience} />}
  </div>;
}
