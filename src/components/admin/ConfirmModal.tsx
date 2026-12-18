"use client";

import React, { useEffect, useId, useRef } from "react";
import {
  AlertCircle
} from "lucide-react";
import { T } from "@/lib/data";
import { cx } from "@/lib/utils";
import { Btn } from "@/components/ui";


// ─── Confirmation Modal ───────────────────────────────────

export default function ConfirmModal({ title, message, onConfirm, onCancel, isDark, busy = false, confirmLabel = "Confirmer", error }: {
  title: string; message: string; onConfirm: () => void; onCancel: () => void; isDark: boolean;
  busy?: boolean; confirmLabel?: string; error?: string;
}) {
  const titleId = useId();
  const messageId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={dialogRef} role="alertdialog" aria-labelledby={titleId} aria-describedby={messageId}
      onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }}
      onClick={event => { if (!busy && event.target === event.currentTarget) onCancel(); }}
      className={cx("fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-sm overflow-visible rounded-2xl shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm", isDark ? "bg-slate-800 border border-slate-700" : "bg-white")}>
      <div className="p-6">
        <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={22} className="text-red-500" />
        </div>
        <h3 id={titleId} className="font-bold text-lg text-center mb-2" style={{ color: isDark ? T.textDark : T.text }}>{title}</h3>
        <p id={messageId} className={cx("text-sm text-center mb-6 break-words", isDark ? "text-slate-300" : "text-slate-600")}>{message}</p>
        {error && <p role="alert" className={cx("mb-4 text-sm", isDark ? "text-red-300" : "text-red-700")}>{error}</p>}
        <div className="flex gap-3">
          <Btn variant="ghost" onClick={onCancel} disabled={busy} className="flex-1">Annuler</Btn>
          <Btn variant="danger" onClick={onConfirm} disabled={busy} className="flex-1">{busy ? "Suppression…" : confirmLabel}</Btn>
        </div>
      </div>
    </dialog>
  );
}
