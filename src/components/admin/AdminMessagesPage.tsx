"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Mail, Send, Search, Users } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { cx, domainColors } from "@/lib/utils";

type Student = { id: number; nom: string; email: string };
type Message = { id: number; senderId: number; recipientId: number; contenu: string; createdAt: string; readAt: string | null; sender: { nom: string; role: "ADMIN" | "ETUDIANT" }; recipient: Student };

export default function AdminMessagesPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const [students, setStudents] = useState<Student[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/messages").then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de charger les messages.");
      if (!cancelled) {
        setStudents(data.students);
        setMessages(data.messages);
        setSelectedId(data.students[0]?.id ?? null);
      }
    }).catch(error => { if (!cancelled) setNotice(error instanceof Error ? error.message : "Erreur de chargement."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filteredStudents = students.filter(student => `${student.nom} ${student.email}`.toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr")));
  const conversation = useMemo(() => messages.filter(message => message.recipientId === selectedId || message.senderId === selectedId), [messages, selectedId]);
  const selectedStudent = students.find(student => student.id === selectedId);

  useEffect(() => {
    const ids = conversation.filter(message => message.sender.role === "ETUDIANT" && !message.readAt).map(message => message.id);
    if (!ids.length) return;
    const controller = new AbortController();
    void fetch("/api/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
      signal: controller.signal,
    }).catch(error => {
      if (!controller.signal.aborted) console.error("Impossible de marquer les messages comme lus", error);
    });
    return () => controller.abort();
  }, [conversation]);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!selectedId || !content.trim()) return;
    setSending(true);
    setNotice("");
    try {
      const response = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipientId: selectedId, contenu: content }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "L’envoi a échoué.");
      setMessages(current => [...current, data.message]);
      setContent("");
      setNotice("Message envoyé à l’étudiant.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "L’envoi a échoué."); }
    finally { setSending(false); }
  }

  const formatDate = (value: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
  const initials = (name: string) => name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

  return <div className="max-w-6xl mx-auto space-y-6">
    <div className="flex items-start gap-4"><div className="w-12 h-12 rounded-2xl text-white flex items-center justify-center shadow-lg" style={{ background: "linear-gradient(135deg, #312E81, #4F46E5)" }}><Mail size={22} /></div><div><h1 className="text-2xl font-bold" style={{ color: dc.text }}>Messagerie</h1><p className="text-sm mt-1" style={{ color: dc.muted }}>Envoyez des informations directement aux étudiants.</p></div></div>
    {notice && <p role="status" className="text-sm" style={{ color: notice.includes("échoué") || notice.includes("Impossible") ? "#dc2626" : "#059669" }}>{notice}</p>}
    <Card isDark={isDark} className="overflow-hidden min-h-[620px] grid grid-cols-1 md:grid-cols-[280px_1fr]">
      <aside className="border-b md:border-b-0 md:border-r p-4" style={{ borderColor: dc.border }}>
        <label className="relative block"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: dc.muted }} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher un étudiant" className="w-full rounded-xl border pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" style={{ background: isDark ? "#0f172a" : "#f8fafc", borderColor: dc.border, color: dc.text }} /></label>
        <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide" style={{ color: dc.muted }}><Users size={14} /> Étudiants <span className="ml-auto">{students.length}</span></div>
        <div className="mt-2 max-h-[420px] overflow-y-auto space-y-1">{filteredStudents.map(student => <button key={student.id} type="button" onClick={() => { setSelectedId(student.id); setNotice(""); }} className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors" style={{ background: selectedId === student.id ? (isDark ? "#312e81" : "#eef2ff") : "transparent" }}><span className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-bold" style={{ background: isDark ? "#334155" : "#e0e7ff", color: isDark ? "#c7d2fe" : "#4338ca" }}>{initials(student.nom)}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold" style={{ color: dc.text }}>{student.nom}</span><span className="block truncate text-xs" style={{ color: dc.muted }}>{student.email}</span></span></button>)}{!loading && filteredStudents.length === 0 && <p className="p-3 text-sm" style={{ color: dc.muted }}>Aucun étudiant trouvé.</p>}</div>
      </aside>
      <section className="flex flex-col min-h-[560px]">
        {selectedStudent ? <><header className="px-5 py-4 border-b flex items-center gap-3" style={{ borderColor: dc.border }}><span className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: isDark ? "#312e81" : "#eef2ff", color: isDark ? "#c7d2fe" : "#4338ca" }}>{initials(selectedStudent.nom)}</span><div><p className="font-semibold" style={{ color: dc.text }}>{selectedStudent.nom}</p><p className="text-xs" style={{ color: dc.muted }}>{selectedStudent.email}</p></div></header>
          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[430px]">{conversation.length ? conversation.map(message => <div key={message.id} className={cx("flex", message.sender.role === "ADMIN" ? "justify-end" : "justify-start")}><div className={cx("max-w-[85%] rounded-2xl px-4 py-3 shadow-sm", message.sender.role === "ADMIN" ? "rounded-br-md bg-indigo-600 text-white" : isDark ? "rounded-bl-md bg-slate-700 text-slate-100" : "rounded-bl-md bg-slate-100 text-slate-900")}><p className="text-sm leading-6 whitespace-pre-wrap break-words">{message.contenu}</p><time className={cx("block mt-2 text-[11px] text-right", message.sender.role === "ADMIN" ? "text-indigo-100" : isDark ? "text-slate-300" : "text-slate-500")}>{formatDate(message.createdAt)}</time></div></div>) : <div className="h-full min-h-48 flex flex-col items-center justify-center text-center"><Mail size={28} className="text-indigo-400" /><p className="mt-3 text-sm font-semibold" style={{ color: dc.text }}>Aucun message échangé</p><p className="mt-1 text-xs" style={{ color: dc.muted }}>Écrivez à {selectedStudent.nom} pour démarrer la conversation.</p></div>}</div>
          <form onSubmit={sendMessage} className="p-4 border-t" style={{ borderColor: dc.border }}><div className="flex items-end gap-3"><textarea value={content} onChange={event => setContent(event.target.value)} maxLength={5000} rows={3} placeholder="Écrire un message à cet étudiant…" className="flex-1 resize-y rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" style={{ background: isDark ? "#0f172a" : "#f8fafc", borderColor: dc.border, color: dc.text }} /><Btn type="submit" disabled={sending || !content.trim()}><Send size={16} /> {sending ? "Envoi…" : "Envoyer"}</Btn></div><p className="mt-2 text-[11px] text-right" style={{ color: dc.muted }}>{content.length}/5000</p></form>
        </> : <div className="flex-1 flex flex-col items-center justify-center p-8 text-center"><Users size={30} className="text-indigo-400" /><p className="mt-3 font-semibold" style={{ color: dc.text }}>{loading ? "Chargement des étudiants…" : "Aucun étudiant disponible"}</p><p className="text-sm mt-1" style={{ color: dc.muted }}>Les comptes étudiants actifs apparaîtront ici.</p></div>}
      </section>
    </Card>
  </div>;
}
