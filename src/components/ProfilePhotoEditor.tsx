"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import ProfileAvatar from "@/components/ProfileAvatar";
import { Btn } from "@/components/ui";
import { PROFILE_PHOTO_MAX_BYTES, PROFILE_PHOTO_TYPES } from "@/lib/profilePhoto";

export default function ProfilePhotoEditor({ name, photoUrl, disabled, onChange }: {
  name: string;
  photoUrl?: string | null;
  disabled: boolean;
  onChange: (url: string | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ file: File; preview: string }>();
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ message: string; error?: boolean }>();
  const preview = pending?.preview;

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function selectPhoto(file?: File) {
    if (!file) return;
    setStatus(undefined);
    if (!PROFILE_PHOTO_TYPES.includes(file.type) || file.size > PROFILE_PHOTO_MAX_BYTES) {
      setStatus({ message: "Choisissez une image JPG, PNG ou WebP de 5 Mo maximum.", error: true });
      return;
    }
    setConfirming(false);
    setPending({ file, preview: URL.createObjectURL(file) });
  }

  async function savePhoto(file?: File) {
    if (saving || disabled) return;
    setSaving(true);
    setStatus(undefined);
    try {
      const response = await fetch("/api/auth/photo", file
        ? { method: "PUT", headers: { "Content-Type": file.type }, body: file }
        : { method: "DELETE" });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? "Impossible de modifier la photo.");
      onChange(data.photoUrl);
      setStatus({ message: file ? "Photo enregistrée." : "Photo supprimée." });
      setPending(undefined);
      setConfirming(false);
    } catch (error) {
      setStatus({ message: error instanceof Error ? error.message : "Impossible de modifier la photo.", error: true });
    } finally { setSaving(false); }
  }

  return <section aria-label="Photo de profil" className="mb-6 border-b border-slate-500/20 pb-5">
    <div className="flex flex-wrap items-center gap-4">
      <ProfileAvatar name={name} photoUrl={preview ?? photoUrl} label={preview ? "Aperçu de la nouvelle photo" : "Photo de profil"}
        className="size-20 rounded-full text-xl ring-2 ring-indigo-500/20 ring-offset-2 ring-offset-transparent" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Photo de profil</p>
        <p className="mb-2 text-xs opacity-70">{pending ? pending.file.name : "JPG, PNG ou WebP · 5 Mo maximum"}</p>
        <input ref={input} type="file" accept={PROFILE_PHOTO_TYPES.join(",")} hidden disabled={disabled || saving}
          onChange={event => { selectPhoto(event.target.files?.[0]); event.target.value = ""; }} />
        <div className="flex flex-wrap gap-2">
          {pending ? <>
            <Btn size="sm" disabled={saving || disabled} onClick={() => void savePhoto(pending.file)}>{saving ? "Enregistrement…" : "Enregistrer la photo"}</Btn>
            <Btn variant="ghost" size="sm" disabled={saving} onClick={() => setPending(undefined)}>Annuler</Btn>
          </> : <>
            <Btn variant="secondary" size="sm" disabled={disabled || saving} onClick={() => input.current?.click()}>
              <Camera size={15} aria-hidden="true" />{photoUrl ? "Modifier la photo" : "Ajouter une photo"}
            </Btn>
            {photoUrl && !confirming && <Btn variant="ghost" size="sm" disabled={disabled || saving} onClick={() => { setStatus(undefined); setConfirming(true); }}>
              <Trash2 size={15} aria-hidden="true" /> Supprimer
            </Btn>}
          </>}
        </div>
      </div>
    </div>
    {confirming && <div className="mt-3 rounded-xl border border-red-500/30 p-3">
      <p className="mb-2 text-sm">Supprimer votre photo de profil ? Vos initiales seront affichées.</p>
      <div className="flex flex-wrap gap-2">
        <Btn variant="danger" size="sm" disabled={saving} onClick={() => void savePhoto()}>{saving ? "Suppression…" : "Supprimer la photo"}</Btn>
        <Btn variant="ghost" size="sm" disabled={saving} onClick={() => setConfirming(false)}>Annuler</Btn>
      </div>
    </div>}
    {status && <p role={status.error ? "alert" : "status"} className={`mt-3 text-sm ${status.error ? "text-red-500" : "opacity-80"}`}>{status.message}</p>}
  </section>;
}
