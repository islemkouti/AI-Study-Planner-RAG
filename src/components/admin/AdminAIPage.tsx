"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  SlidersHorizontal
} from "lucide-react";
import { T } from "@/lib/data";
import { cx, domainColors } from "@/lib/utils";
import { Btn, Badge, Card } from "@/components/ui";
import { AI_HISTORY } from "@/lib/adminData";


// ─── Admin AI Supervision ─────────────────────────────────

export default function AdminAIPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const [model, setModel] = useState("claude-sonnet-5");
  const [maxTokens, setMaxTokens] = useState("2048");
  const [temp, setTemp] = useState("0.7");
  const [saved, setSaved] = useState(false);

  function save() { setSaved(true); setTimeout(() => setSaved(false), 2500); }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Supervision IA</h1>
        <p className="text-sm" style={{ color: dc.muted }}>Historique des générations et paramètres du modèle d'IA.</p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Générations totales", value: "2 340", color: T.indigo },
          { label: "Tokens utilisés", value: "4.2M", color: T.teal },
          { label: "Taux de succès", value: "97.8%", color: T.green },
          { label: "Temps moyen", value: "1.4s", color: T.amber },
        ].map(s => (
          <Card key={s.label} isDark={isDark} className="p-4 text-center">
            <div className="text-xl font-black mb-1" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs" style={{ color: dc.muted }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* History */}
      <Card isDark={isDark} className="p-6">
        <h2 className="font-bold mb-4" style={{ color: dc.text }}>Historique des générations</h2>
        <div className="space-y-3">
          {AI_HISTORY.map(h => (
            <div key={h.id} className={cx("flex items-center gap-4 p-4 rounded-xl", isDark ? "bg-slate-700/50" : "bg-slate-50")}>
              <div className={cx("w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0", h.status === "success" ? "bg-green-100" : "bg-red-100")}>
                {h.status === "success" ? <CheckCircle size={16} className="text-green-600" /> : <AlertCircle size={16} className="text-red-500" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm" style={{ color: dc.text }}>{h.type}</span>
                  <Badge color="indigo">{h.subject}</Badge>
                </div>
                <div className="text-xs mt-0.5" style={{ color: dc.muted }}>Par {h.user} · {h.date}</div>
              </div>
              <div className="text-xs font-semibold text-right flex-shrink-0" style={{ color: dc.muted }}>
                <div>{h.tokens.toLocaleString()} tokens</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Model settings */}
      <Card isDark={isDark} className="p-6">
        <h2 className="font-bold mb-5" style={{ color: dc.text }}>Paramètres du modèle</h2>
        {saved && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm mb-4">
            <CheckCircle size={15} /> Paramètres sauvegardés avec succès.
          </div>
        )}
        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="text-sm font-semibold mb-1.5 block" style={{ color: dc.text }}>Modèle IA</label>
            <select value={model} onChange={e => setModel(e.target.value)} className={cx("w-full rounded-xl border px-3 py-2.5 text-sm", isDark ? "bg-slate-700 border-slate-600 text-slate-200" : "bg-slate-50 border-slate-200")}>
              <option value="claude-sonnet-5">Claude Sonnet 5</option>
              <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5</option>
              <option value="claude-opus-5-5">Claude Opus 5.5</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold mb-1.5 block" style={{ color: dc.text }}>Tokens max</label>
            <input type="number" value={maxTokens} onChange={e => setMaxTokens(e.target.value)} className={cx("w-full rounded-xl border px-3 py-2.5 text-sm", isDark ? "bg-slate-700 border-slate-600 text-slate-100" : "bg-slate-50 border-slate-200")} />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1.5 block" style={{ color: dc.text }}>Température ({temp})</label>
            <input type="range" min="0" max="1" step="0.1" value={temp} onChange={e => setTemp(e.target.value)} className="w-full mt-2 accent-indigo-600" />
          </div>
        </div>
        <Btn variant="primary" onClick={save}><SlidersHorizontal size={16} /> Sauvegarder les paramètres</Btn>
      </Card>
    </div>
  );
}
