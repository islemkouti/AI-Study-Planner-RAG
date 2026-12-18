"use client";

import { FormEvent, useEffect, useState } from "react";
import { Inbox, Mail, MessageCircle, Send } from "lucide-react";
import { Btn, Card } from "@/components/ui";
import { domainColors } from "@/lib/utils";
import { useSession } from "@/lib/useSession";

type Admin = { id: number; nom: string };
type Message = {
  id: number;
  senderId: number;
  recipientId: number;
  contenu: string;
  createdAt: string;
  readAt: string | null;
  sender: { nom: string; role: "ADMIN" | "ETUDIANT" };
};

export default function MessagesPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const { user } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [replyTarget, setReplyTarget] = useState<{ messageId: number; adminId: number } | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [complaintAdminId, setComplaintAdminId] = useState("");
  const [complaintSubject, setComplaintSubject] = useState("");
  const [complaintContent, setComplaintContent] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadMessages() {
      try {
        const response = await fetch("/api/messages");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Impossible de charger vos messages.");
        if (cancelled) return;
        setMessages(data.messages ?? []);
        setAdmins(data.admins ?? []);
        if (data.admins?.length) setComplaintAdminId(String(data.admins[0].id));
        if (data.unreadCount > 0) {
          await fetch("/api/messages", { method: "PATCH" });
          if (!cancelled) setMessages(current => current.map(message => message.sender.role === "ADMIN" && message.recipientId === user?.id ? { ...message, readAt: message.readAt ?? new Date().toISOString() } : message));
        }
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Erreur de chargement.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadMessages();
    return () => { cancelled = true; };
  }, [user?.id]);

  async function sendToAdmin(recipientId: number, contenu: string) {
    setSending(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId, contenu }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "L'envoi a échoué.");
      setMessages(current => [...current, data.message]);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "L'envoi a échoué.");
      return false;
    } finally {
      setSending(false);
    }
  }

  async function sendReply(event: FormEvent, adminId: number) {
    event.preventDefault();
    const content = replyContent.trim();
    if (!content) return;
    if (await sendToAdmin(adminId, content)) {
      setReplyContent("");
      setReplyTarget(null);
      setNotice("Votre réponse a été envoyée à l'administration.");
    }
  }

  async function sendComplaint(event: FormEvent) {
    event.preventDefault();
    const subject = complaintSubject.trim();
    const content = complaintContent.trim();
    const adminId = Number(complaintAdminId);
    if (!subject || !content || !Number.isInteger(adminId)) return;
    const complaint = `Réclamation — ${subject}\n\n${content}`;
    if (await sendToAdmin(adminId, complaint)) {
      setComplaintSubject("");
      setComplaintContent("");
      setComplaintOpen(false);
      setNotice("Votre réclamation a été envoyée à l'administration.");
    }
  }

  const formatDate = (value: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" }).format(new Date(value));
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${isDark ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-white border-slate-200 text-slate-900"}`;

  return <div className="max-w-4xl mx-auto space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-4"><div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200/50"><Mail size={22} /></div><div><h1 className="text-2xl font-bold" style={{ color: dc.text }}>Messages</h1><p className="text-sm mt-1" style={{ color: dc.muted }}>Échangez avec l’administration et suivez vos réclamations.</p></div></div>
      <Btn type="button" variant="secondary" onClick={() => { setComplaintOpen(open => !open); setError(""); }}><MessageCircle size={16} /> Envoyer une réclamation</Btn>
    </div>

    {complaintOpen && <Card isDark={isDark} className="p-5 sm:p-6">
      <h2 className="font-bold mb-4" style={{ color: dc.text }}>Nouvelle réclamation</h2>
      {admins.length === 0 ? <p className="text-sm text-amber-600">Aucun administrateur actif n’est disponible pour le moment.</p> : <form onSubmit={sendComplaint} className="space-y-3">
        {admins.length > 1 && <div><label htmlFor="complaint-admin" className="block text-xs font-semibold mb-1" style={{ color: dc.muted }}>Destinataire</label><select id="complaint-admin" value={complaintAdminId} onChange={event => setComplaintAdminId(event.target.value)} className={inputClass}>{admins.map(admin => <option key={admin.id} value={admin.id}>{admin.nom}</option>)}</select></div>}
        <div><label htmlFor="complaint-subject" className="block text-xs font-semibold mb-1" style={{ color: dc.muted }}>Objet</label><input id="complaint-subject" required maxLength={150} value={complaintSubject} onChange={event => setComplaintSubject(event.target.value)} placeholder="Ex. Problème avec mon planning" className={inputClass} /></div>
        <div><label htmlFor="complaint-content" className="block text-xs font-semibold mb-1" style={{ color: dc.muted }}>Votre réclamation</label><textarea id="complaint-content" required maxLength={4800} rows={4} value={complaintContent} onChange={event => setComplaintContent(event.target.value)} placeholder="Décrivez votre demande…" className={inputClass} /></div>
        <div className="flex justify-end"><Btn type="submit" disabled={sending || !complaintSubject.trim() || !complaintContent.trim()}><Send size={16} /> {sending ? "Envoi…" : "Envoyer la réclamation"}</Btn></div>
      </form>}
    </Card>}

    {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
    {notice && <p role="status" className="text-sm text-emerald-600">{notice}</p>}
    {loading ? <Card isDark={isDark} className="p-8 text-center text-sm"><span style={{ color: dc.muted }}>Chargement de votre boîte de réception…</span></Card> : messages.length ? <div className="space-y-3">{messages.map(message => {
      const fromAdmin = message.sender.role === "ADMIN";
      return <Card key={message.id} isDark={isDark} className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4"><div className="flex items-start gap-3 min-w-0"><div className="w-10 h-10 shrink-0 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">{message.sender.nom.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()}</div><div className="min-w-0"><div className="flex items-center gap-2 flex-wrap"><p className="font-semibold" style={{ color: dc.text }}>{fromAdmin ? message.sender.nom : "Vous"}</p>{fromAdmin && !message.readAt && <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-semibold">Nouveau</span>}</div><time className="text-xs" style={{ color: dc.muted }}>{formatDate(message.createdAt)}</time></div></div><Inbox size={18} className="text-indigo-500 shrink-0 mt-1" /></div>
        <p className="mt-4 text-sm leading-6 whitespace-pre-wrap break-words" style={{ color: dc.text }}>{message.contenu}</p>
        {fromAdmin && <div className="mt-4">
          {replyTarget?.messageId === message.id ? <form onSubmit={event => sendReply(event, replyTarget.adminId)} className="space-y-2"><textarea autoFocus required maxLength={5000} rows={3} value={replyContent} onChange={event => setReplyContent(event.target.value)} placeholder={`Répondre à ${message.sender.nom}…`} className={inputClass} /><div className="flex justify-end gap-2"><Btn type="button" variant="ghost" size="sm" onClick={() => { setReplyTarget(null); setReplyContent(""); }}>Annuler</Btn><Btn type="submit" size="sm" disabled={sending || !replyContent.trim()}><Send size={14} /> {sending ? "Envoi…" : "Envoyer la réponse"}</Btn></div></form> : <button type="button" onClick={() => { setReplyTarget({ messageId: message.id, adminId: message.senderId }); setReplyContent(""); setError(""); }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"><MessageCircle size={15} /> Répondre</button>}
        </div>}
      </Card>;
    })}</div> : <Card isDark={isDark} className="p-12 text-center"><div className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: isDark ? "#1e293b" : "#eef2ff" }}><Inbox size={25} className="text-indigo-500" /></div><h2 className="font-semibold mt-4" style={{ color: dc.text }}>Votre boîte de réception est vide</h2><p className="text-sm mt-1" style={{ color: dc.muted }}>Les messages de l’administration apparaîtront ici.</p></Card>}
  </div>;
}
