"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageSquareQuote, Pencil, Plus, Trash2 } from "lucide-react";
import { Btn } from "@/components/ui";
import { cx } from "@/lib/utils";

type Review = { id: number; userId: number; name: string; text: string; createdAt: string };
type Draft = { id?: number; text: string };
const emptyDraft: Draft = { text: "" };
const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" });

export default function TestimonialsSection({ isDark, onSignIn, admin = false }: {
  isDark: boolean;
  onSignIn?: () => void;
  admin?: boolean;
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [student, setStudent] = useState<{ id: number; name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [deletion, setDeletion] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogOpen = (student !== null && draft !== null) || deletion !== null;
  const publicPage = Boolean(onSignIn);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/testimonials", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (cancelled) return;
        setReviews(data.testimonials);
        if (data.userId != null) {
          setStudent({ id: data.userId, name: data.userName });
          if (publicPage && new URLSearchParams(window.location.search).get("testimonial") === "add") {
            setDraft(emptyDraft);
            window.history.replaceState(null, "", "/#testimonials");
          }
        }
      })
      .catch(() => { if (!cancelled) setLoadFailed(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [publicPage]);

  useEffect(() => {
    if (dialogOpen) dialog.current?.showModal();
    else dialog.current?.close();
  }, [dialogOpen]);

  function closeDialog() {
    setDraft(null);
    setDeletion(null);
    setError("");
  }

  function addReview() {
    if (student) {
      setDraft(emptyDraft);
    } else if (onSignIn) {
      onSignIn();
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialogOpen || busy) return;
    const id = draft?.id ?? deletion?.id;
    const method = deletion ? "DELETE" : id ? "PUT" : "POST";
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(id ? `/api/testimonials/${id}` : "/api/testimonials", {
        method,
        ...(draft && {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: draft.text }),
        }),
      });
      const data = await response.json();
      if (response.status === 401 && draft) {
        setStudent(null);
        closeDialog();
        setNotice("Reconnectez-vous avec un compte étudiant pour publier un avis.");
        return;
      }
      if (!response.ok) throw new Error(data.error ?? "Impossible de traiter cet avis.");
      if (deletion) {
        setReviews(current => current.filter(review => review.id !== deletion.id));
        setNotice("Avis supprimé.");
      } else if (id) {
        setReviews(current => current.map(review => review.id === id ? { ...review, ...data.testimonial } : review));
        setNotice("Avis mis à jour.");
      } else {
        setReviews(current => [data.testimonial, ...current]);
        setNotice("Avis publié.");
      }
      closeDialog();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  const panel = isDark ? "border-slate-700 bg-slate-800 text-slate-100" : "border-slate-200 bg-white text-slate-900";
  const muted = isDark ? "text-slate-300" : "text-slate-600";
  const field = cx("mt-2 w-full rounded-lg border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500", panel);
  const title = admin ? "Modération des avis" : "Avis des étudiants";
  const formTitle = deletion ? "Supprimer cet avis ?" : draft?.id ? "Modifier mon avis" : "Publier un avis";

  return (
    <section id={publicPage ? "testimonials" : undefined} className={cx(
      publicPage && "scroll-mt-16 px-6 py-16 sm:py-24",
      publicPage && (isDark ? "bg-slate-900" : "bg-slate-50"),
      isDark ? "text-slate-100" : "text-slate-900",
    )}>
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
            <p className={cx("mt-2 text-sm", muted)}>
              {admin ? "Consultez et modérez les avis publiés sur la plateforme." : "Retours d’expérience sur AI Study Planner."}
            </p>
          </div>
          {!admin && !loading && (student || onSignIn) && !loadFailed && (
            <Btn onClick={addReview}><Plus size={17} /> {student ? "Publier un avis" : "Se connecter pour publier"}</Btn>
          )}
        </header>

        <div role="status">
          {notice && <p className={cx("mb-4 text-sm font-medium", isDark ? "text-emerald-300" : "text-emerald-700")}>{notice}</p>}
        </div>
        {loading && <p role="status" className={muted}>Chargement des avis…</p>}
        {loadFailed && <p role="alert" className={muted}>Impossible de charger les avis.</p>}
        {!loading && !loadFailed && (reviews.length === 0 ? (
          <div className={cx("rounded-2xl border border-dashed p-10 text-center", panel)}>
            <MessageSquareQuote aria-hidden="true" size={24} className="mx-auto mb-3 opacity-60" />
            <p className="font-medium">Aucun avis publié pour le moment.</p>
          </div>
        ) : (
          <ul className={cx("grid gap-4", !admin && "sm:grid-cols-2")}>
            {reviews.map(review => {
              const owned = !admin && student?.id === review.userId;
              const initials = review.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
              return (
                <li key={review.id} className={cx("flex min-w-0 flex-col rounded-2xl border p-5 sm:p-6", panel)}>
                  <header className="flex items-start gap-3">
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{initials}</span>
                    <div className="min-w-0 grow break-words">
                      <p className="font-semibold">{review.name}</p>
                    </div>
                    <time dateTime={review.createdAt} className={cx("shrink-0 text-xs", muted)}>{dateFormat.format(new Date(review.createdAt))}</time>
                  </header>
                  <p className="my-4 grow whitespace-pre-wrap break-words text-sm leading-relaxed">{review.text}</p>
                  {(owned || admin) && (
                    <div className={cx("flex flex-wrap items-center justify-end gap-2 border-t pt-3", isDark ? "border-slate-700" : "border-slate-200")}>
                      {owned && <Btn variant="secondary" size="sm" onClick={() => setDraft(review)}><Pencil size={14} /> Modifier</Btn>}
                      <Btn variant="danger" size="sm" onClick={() => setDeletion(review)}><Trash2 size={14} /> Supprimer</Btn>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ))}
      </div>

      <dialog ref={dialog} aria-labelledby="review-dialog-title" onCancel={event => {
        event.preventDefault();
        if (!busy) closeDialog();
      }} className={cx("m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl border p-6 shadow-xl backdrop:bg-slate-950/60", panel)}>
        {dialogOpen && (
          <form onSubmit={submitReview}>
            <h3 id="review-dialog-title" className="text-xl font-bold">{formTitle}</h3>
            {draft && (
              <fieldset disabled={busy} className="mt-4 space-y-4">
                <p className={cx("text-sm", muted)}>Publié sous le nom de {student?.name}</p>
                <label className="block text-sm font-medium">
                  Votre avis
                  <textarea required minLength={10} maxLength={500} rows={4} value={draft.text} onChange={event => setDraft({ ...draft, text: event.target.value })} className={cx(field, "resize-y")} />
                  <span className={cx("mt-1 flex justify-between gap-2 text-xs font-normal", muted)}>
                    <span>10 caractères minimum</span><span>{draft.text.length}/500</span>
                  </span>
                </label>
              </fieldset>
            )}
            {deletion && <p className={cx("mt-3 break-words text-sm", muted)}>
              {admin ? `L’avis de ${deletion.name} sera retiré définitivement.` : "Votre avis sera retiré définitivement."}
            </p>}
            {error && <p role="alert" className={cx("mt-3 text-sm", isDark ? "text-red-300" : "text-red-700")}>{error}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Btn variant="secondary" onClick={closeDialog} disabled={busy}>Annuler</Btn>
              <Btn type="submit" variant={deletion ? "danger" : "primary"} disabled={busy}>
                {busy ? "Traitement…" : deletion ? "Supprimer" : draft?.id ? "Enregistrer" : "Publier"}
              </Btn>
            </div>
          </form>
        )}
      </dialog>
    </section>
  );
}
