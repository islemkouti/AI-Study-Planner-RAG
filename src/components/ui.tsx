"use client";

import React from "react";
import { T } from "@/lib/data";
import { cx, statusColor } from "@/lib/utils";

export function Btn({
  children, variant = "primary", size = "md", onClick, className = "", disabled = false, type = "button",
}: {
  children: React.ReactNode; variant?: "primary" | "secondary" | "ghost" | "danger" | "teal" | "amber";
  size?: "sm" | "md" | "lg"; onClick?: () => void; className?: string; disabled?: boolean; type?: "button" | "submit";
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "text-sm px-3 py-1.5", md: "text-sm px-4 py-2.5", lg: "text-base px-6 py-3" };
  const variants: Record<string, string> = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800 focus:ring-indigo-500 shadow-sm",
    secondary: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 active:bg-indigo-200 focus:ring-indigo-400",
    ghost: "text-slate-600 hover:bg-slate-100 active:bg-slate-200 focus:ring-slate-400",
    danger: "bg-red-500 text-white hover:bg-red-600 active:bg-red-700 focus:ring-red-400 shadow-sm",
    teal: "bg-teal-500 text-white hover:bg-teal-600 active:bg-teal-700 focus:ring-teal-400 shadow-sm",
    amber: "bg-amber-400 text-white hover:bg-amber-500 active:bg-amber-600 focus:ring-amber-400 shadow-sm",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cx(base, sizes[size], variants[variant], className)}>
      {children}
    </button>
  );
}

export function Badge({ children, color = "indigo" }: { children: React.ReactNode; color?: string }) {
  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    teal: "bg-teal-50 text-teal-700 ring-teal-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
    green: "bg-green-50 text-green-700 ring-green-200",
    orange: "bg-orange-50 text-orange-700 ring-orange-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    purple: "bg-purple-50 text-purple-700 ring-purple-200",
    gray: "bg-slate-100 text-slate-600 ring-slate-200",
  };
  return (
    <span className={cx("inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full ring-1", colorMap[color] || colorMap.gray)}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, color = T.indigo, size = "md", showLabel = false }: { value: number; color?: string; size?: "sm" | "md" | "lg"; showLabel?: boolean }) {
  const heights = { sm: "h-1.5", md: "h-2", lg: "h-3" };
  return (
    <div className="w-full">
      {showLabel && <div className="flex justify-between text-xs text-slate-500 mb-1"><span>{value}%</span></div>}
      <div className={cx("w-full bg-slate-100 rounded-full overflow-hidden", heights[size])}>
        <div className={cx("h-full rounded-full transition-all duration-700", heights[size])} style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = statusColor(status);
  return <Badge color={status === "fort" ? "green" : status === "moyen" ? "orange" : "red"}>{s.label}</Badge>;
}

export function Card({ children, className = "", isDark = false, onClick }: {
  children: React.ReactNode; className?: string; isDark?: boolean; onClick?: () => void;
}) {
  return (
    <div className={cx(
      "rounded-2xl border shadow-sm",
      isDark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100",
      className
    )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      } : undefined}
    >
      {children}
    </div>
  );
}

export function Input({ label, placeholder, type = "text", value, onChange, icon: Icon }: {
  label?: string; placeholder?: string; type?: string; value?: string; onChange?: (v: string) => void; icon?: React.ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <div>
      {label && <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>}
      <div className="relative">
        {Icon && <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange?.(e.target.value)}
          className={cx(
            "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400",
            "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all",
            Icon && "pl-9"
          )}
        />
      </div>
    </div>
  );
}
