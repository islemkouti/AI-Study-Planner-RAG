"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Brain,
  Send
} from "lucide-react";
import { INITIAL_MESSAGES, SUGGESTED_PROMPTS } from "@/lib/data";
import { cx, domainColors } from "@/lib/utils";
import ProfileAvatar from "@/components/ProfileAvatar";
import { Btn, Card } from "@/components/ui";
import { readStudyPlan, saveStudyPlan, type StudyPlanEvent } from "@/lib/studyPlan";
import { useSession } from "@/lib/useSession";


// ─── Assistant Page ───────────────────────────────────────

interface ChatMessage { id: number; role: "user" | "assistant"; content: string; time: string; }

export default function AssistantPage({ isDark }: { isDark: boolean }) {
  const dc = domainColors(isDark);
  const { user } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/chat").then(async response => {
      if (!response.ok) return;
      const data = await response.json();
      if (cancelled) return;
      setConversationId(typeof data.conversationId === "number" ? data.conversationId : null);
      if (Array.isArray(data.messages) && data.messages.length) {
        setMessages([...INITIAL_MESSAGES, ...data.messages]);
      }
    }).catch(() => {
      // Keep the welcome message visible if history cannot be loaded.
    }).finally(() => { if (!cancelled) setHistoryLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  async function send(text: string) {
    if (!text.trim() || typing || historyLoading) return;
    const userMsg: ChatMessage = { id: Date.now(), role: "user", content: text, time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setError("");
    setTyping(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text.trim(), conversationId, studyPlan: readStudyPlan() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (response.status === 429 ? "Limite gratuite atteinte. Réessayez plus tard." : "Une erreur est survenue."));
      const aiMsg: ChatMessage = {
        id: Date.now() + 1, role: "assistant",
        content: data.reply,
        time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      };
      if (typeof data.conversationId === "number") setConversationId(data.conversationId);
      if (Array.isArray(data.planEvents)) saveStudyPlan(data.planEvents as StudyPlanEvent[]);
      setMessages(m => [...m, aiMsg]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de joindre l'assistant.");
    } finally { setTyping(false); }
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold" style={{ color: dc.text }}>Assistant IA</h1>
        <p className="text-sm" style={{ color: dc.muted }}>Posez vos questions, obtenez des explications et des quiz personnalisés.</p>
      </div>

      {/* Suggested prompts */}
      <div className="flex gap-2 flex-wrap mb-4">
        {SUGGESTED_PROMPTS.map(p => (
          <button key={p} onClick={() => send(p)} disabled={historyLoading || typing}
            className={cx("px-3 py-1.5 rounded-xl text-xs font-medium border transition-all hover:border-indigo-400",
              isDark ? "border-slate-700 text-slate-300 hover:bg-slate-700" : "border-slate-200 text-slate-600 hover:bg-indigo-50")}>
            {p}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      {/* Messages */}
      <Card isDark={isDark} className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.map(msg => (
            <div key={msg.id} className={cx("flex gap-3", msg.role === "user" && "flex-row-reverse")}>
              {msg.role === "assistant" ? (
                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-indigo-200">
                  <Brain size={18} className="text-white" />
                </div>
              ) : (
                <ProfileAvatar name={user?.nom ?? ""} photoUrl={user?.photoUrl} className="size-9 rounded-xl text-xs" />
              )}
              <div className={cx("max-w-[75%]", msg.role === "user" && "items-end flex flex-col")}>
                <div className={cx("px-4 py-3 rounded-2xl text-sm leading-relaxed", msg.role === "assistant"
                  ? isDark ? "bg-slate-700 text-slate-100" : "bg-slate-100 text-slate-900"
                  : "bg-indigo-600 text-white"
                )}>
                  {msg.content.split("\n").map((line, i) => (
                    <p key={i} className={i > 0 ? "mt-1" : ""}>{line}</p>
                  ))}
                </div>
                <div className="text-xs mt-1 px-1" style={{ color: dc.muted }}>{msg.time}</div>
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center flex-shrink-0">
                <Brain size={18} className="text-white" />
              </div>
              <div className={cx("px-4 py-3 rounded-2xl", isDark ? "bg-slate-700" : "bg-slate-100")}>
                <div className="flex gap-1.5 items-center h-5">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className={cx("p-4 border-t", isDark ? "border-slate-700" : "border-slate-100")}>
          <div className="flex gap-3">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), void send(input))}
              placeholder="Posez une question sur vos cours..."
              className={cx("flex-1 rounded-xl border px-4 py-2.5 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500",
                isDark ? "bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400" : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400")}
            />
            <Btn variant="primary" onClick={() => void send(input)} disabled={!input.trim() || typing || historyLoading}>
              <Send size={16} />
            </Btn>
          </div>
        </div>
      </Card>
    </div>
  );
}
