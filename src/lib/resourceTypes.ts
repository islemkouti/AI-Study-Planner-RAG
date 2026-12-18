export const RESOURCE_LABELS = {
  COURS: "Cours", TD: "TD", TP: "TP", EXAMEN: "Examen",
  VIDEO: "Vidéo", LIEN: "Lien", AUTRE: "Autre",
} as const;

export const UPLOAD_TYPES = ["COURS", "TD", "TP", "EXAMEN", "AUTRE"] as const;
export const MAX_RESOURCE_BYTES = 10 * 1024 * 1024;

export type ResourceItem = {
  id: number;
  titre: string;
  type: keyof typeof RESOURCE_LABELS;
  sujet: string | null;
  chapitre: string | null;
  slug: string | null;
  subjectId: number | null;
  chapterId: number | null;
  taille: number | null;
  mimeType: string | null;
  createdAt: string;
  resume: string | null;
};
