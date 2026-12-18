"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  BarChart2,
  Brain,
  Target,
  Clock,
  TrendingUp,
  FileText,
  Moon,
  Sun,
  Sparkles,
  Zap,
  Flame,
  Trophy
} from "lucide-react";
import { type Page } from "@/lib/types";
import { T } from "@/lib/data";
import { cx } from "@/lib/utils";
import { Btn } from "@/components/ui";
import TestimonialsSection from "@/components/pages/TestimonialsSection";


// ─── Landing Page ─────────────────────────────────────────

export default function LandingPage({ onStart, onReviewSignIn, isDark, onToggleDark }: { onStart: () => void; onReviewSignIn: () => void; isDark: boolean; onToggleDark: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);



  const features = [
    { icon: Brain, title: "Planning IA adaptatif", desc: "L'IA analyse vos résultats et réorganise votre emploi du temps en temps réel.", color: T.indigo },
    { icon: Target, title: "Diagnostic précis", desc: "Identifiez vos points forts et faibles chapitre par chapitre grâce à des tests ciblés.", color: T.teal },
    { icon: Zap, title: "Quiz intelligents", desc: "Questions adaptées à votre niveau, générées depuis vos propres documents.", color: T.amber },
    { icon: FileText, title: "Résumés IA", desc: "Uploadez vos cours et obtenez des fiches de révision et résumés instantanés.", color: T.orange },
    { icon: Calendar, title: "Calendrier intelligent", desc: "Vos sessions de révision s'insèrent automatiquement dans vos créneaux libres.", color: T.purple },
    { icon: BarChart2, title: "Suivi de progrès", desc: "Visualisez votre évolution et mesurez votre maîtrise par matière et chapitre.", color: T.green },
  ];

  const steps = [
    { n: "01", title: "Cours", desc: "Importez vos supports de cours", color: T.indigo },
    { n: "02", title: "Quiz", desc: "Testez vos connaissances", color: T.teal },
    { n: "03", title: "Diagnostic", desc: "Identifiez vos lacunes", color: T.amber },
    { n: "04", title: "Planning", desc: "L'IA génère votre plan", color: T.orange },
    { n: "05", title: "Suivi", desc: "Progressez, jour après jour", color: T.purple },
    { n: "06", title: "Adaptation", desc: "Le plan évolue avec vous", color: T.green },
  ];


  return (
    <div className={cx("min-h-screen", isDark ? "bg-slate-950 text-slate-100" : "bg-white text-slate-900")} style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Navbar */}
      <nav className={cx(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        scrolled
          ? isDark ? "bg-slate-950/90 backdrop-blur border-b border-slate-800 shadow-sm" : "bg-white/90 backdrop-blur border-b border-slate-200 shadow-sm"
          : isDark ? "border-slate-800/70 bg-slate-950/85 backdrop-blur" : "border-slate-200/75 bg-white/85 backdrop-blur"
      )}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <Brain size={18} className="text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight sm:text-lg">AI Study Planner</span>
          </div>
          <div className="hidden items-center gap-7 text-sm font-semibold md:flex">
            <a href="#features" className={cx("transition-colors hover:text-indigo-500", isDark ? "text-slate-300" : "text-slate-600")}>Fonctionnalités</a>
            <a href="#how" className={cx("transition-colors hover:text-indigo-500", isDark ? "text-slate-300" : "text-slate-600")}>Comment ça marche</a>
            <a href="#testimonials" className={cx("transition-colors hover:text-indigo-500", isDark ? "text-slate-300" : "text-slate-600")}>Avis</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onToggleDark} aria-label={isDark ? "Activer le mode clair" : "Activer le mode sombre"} className={cx("rounded-lg p-2 transition-colors", isDark ? "hover:bg-slate-800" : "hover:bg-slate-100")}>
              {isDark ? <Sun size={18} className="text-slate-300" /> : <Moon size={18} className="text-slate-500" />}
            </button>
            <Btn variant="primary" size="sm" onClick={onStart}>Commencer</Btn>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-24 pt-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full opacity-10" style={{ background: `radial-gradient(circle, ${T.indigo}, transparent)` }} />
          <div className="absolute top-60 -left-20 w-80 h-80 rounded-full opacity-8" style={{ background: `radial-gradient(circle, ${T.teal}, transparent)` }} />
        </div>
        <div className="relative mx-auto max-w-4xl">
          <div className="text-center">
            <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Un planning qui{" "}
              <span className="text-transparent bg-clip-text" style={{ backgroundImage: `linear-gradient(135deg, ${T.indigo}, ${T.teal})` }}>
                s'adapte à l'étudiant
              </span>
              ,<br />et non l'étudiant au planning
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-slate-500 md:text-xl">
              Révision intelligente pour les étudiants Bac et Cycle Ingénieur. L'IA analyse vos résultats et crée un planning sur mesure qui évolue avec vous.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Btn variant="primary" size="lg" onClick={onStart}>
                <Sparkles size={18} />
                Commencer gratuitement
              </Btn>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-slate-400">
              {["🎓 Bac & Cycle Ingénieur", "🤖 Planification IA", "📊 Suivi en temps réel", "🆓 Gratuit pour commencer"].map(f => (
                <span key={f}>{f}</span>
              ))}
            </div>
          </div>

          {/* Hero card preview */}
          <div className="relative mt-16 w-full min-w-0">
            <div className={cx("overflow-hidden rounded-3xl border shadow-2xl", isDark ? "bg-slate-900 border-slate-700" : "bg-slate-50 border-slate-200")}>
              <div className={cx("flex items-center gap-2 px-5 py-3 border-b", isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white")}>
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <span className="ml-3 text-xs text-slate-400 font-mono">aistudyplanner.app/dashboard</span>
              </div>
              <div className="grid grid-cols-2 gap-4 p-6 md:grid-cols-4">
                {[
                  { label: "Prochain exam", value: "J-12", sub: "Réseaux", icon: Clock, color: T.red },
                  { label: "Progression", value: "67%", sub: "Cette semaine", icon: TrendingUp, color: T.teal },
                  { label: "Streak", value: "7 jours", sub: "Consécutifs", icon: Flame, color: T.amber },
                  { label: "Score global", value: "62%", sub: "Maîtrise", icon: Trophy, color: T.indigo },
                ].map(card => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className={cx("rounded-2xl border p-4", isDark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white shadow-sm")}>
                      <div className="mb-3 flex size-8 items-center justify-center rounded-xl" style={{ background: card.color + "20" }}>
                        <Icon size={16} style={{ color: card.color }} />
                      </div>
                      <div className="text-xl font-bold" style={{ color: isDark ? T.textDark : T.text }}>{card.value}</div>
                      <div className="text-xs mt-0.5" style={{ color: isDark ? T.mutedDark : T.muted }}>{card.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className={cx("px-6 py-24", isDark ? "bg-slate-900" : "bg-slate-50")}>
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Comment ça marche</h2>
            <p className={cx("mx-auto max-w-xl", isDark ? "text-slate-300" : "text-slate-600")}>Six étapes pour une révision optimisée et personnalisée.</p>
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
            {steps.map(s => (
              <div key={s.n} className={cx("relative rounded-2xl border p-6", isDark ? "border-slate-700 bg-slate-800" : "border-slate-100 bg-white shadow-sm")}>
                <div className="mb-4 text-4xl font-black opacity-15">{s.n}</div>
                <div className="mb-3 grid size-10 place-items-center rounded-xl" style={{ background: s.color + "15" }}>
                  <div className="w-3 h-3 rounded-full" style={{ background: s.color }} />
                </div>
                <div className="text-sm font-bold tracking-tight sm:text-lg mb-1">{s.title}</div>
                <div className={cx("text-sm", isDark ? "text-slate-300" : "text-slate-600")}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Tout ce dont vous avez besoin</h2>
            <p className={cx("mx-auto max-w-xl", isDark ? "text-slate-300" : "text-slate-600")}>Une plateforme complète pour maximiser votre efficacité de révision.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map(f => {
              const Icon = f.icon;
              return (
                <div key={f.title} className={cx("rounded-2xl border p-6 transition-all hover:-translate-y-1", isDark ? "border-slate-800 bg-slate-900 hover:border-indigo-500" : "border-slate-100 bg-white shadow-sm hover:shadow-md")}>
                  <div className="mb-4 flex size-12 items-center justify-center rounded-2xl" style={{ background: f.color + "15" }}>
                    <Icon size={22} style={{ color: f.color }} />
                  </div>
                  <h3 className="text-sm font-bold tracking-tight sm:text-lg mb-2">{f.title}</h3>
                  <p className={cx("text-sm leading-relaxed", isDark ? "text-slate-300" : "text-slate-600")}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <TestimonialsSection isDark={isDark} onSignIn={onReviewSignIn} />

      {/* Footer */}
      <footer className={cx("border-t px-6 py-10", isDark ? "border-slate-800 bg-slate-950" : "border-slate-100")}>
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center"><Brain size={14} className="text-white" /></div>
            <span className="font-bold text-sm">AI Study Planner</span>
          </div>
          <div className="text-sm text-slate-400">© 2026 AI Study Planner. Tous droits réservés.</div>
          <div className="flex gap-6 text-sm text-slate-400">
            <a href="#" className="hover:text-indigo-600 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

