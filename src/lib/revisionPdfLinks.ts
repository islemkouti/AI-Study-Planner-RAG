import { RESOURCE_LABELS } from "./resourceTypes";

export const REVISION_PDF_TYPES = ["COURS", "TD", "TP", "EXAMEN", "AUTRE"] as const;
export type RevisionPdfType = (typeof REVISION_PDF_TYPES)[number];

export const REVISION_PDF_LABELS: Record<RevisionPdfType, string> = {
  COURS: RESOURCE_LABELS.COURS,
  TD: RESOURCE_LABELS.TD,
  TP: RESOURCE_LABELS.TP,
  EXAMEN: "Examen blanc",
  AUTRE: "Fiche méthode",
};

export function revisionPdfUrl(subject: string, type: RevisionPdfType, chapter?: string, audience?: string) {
  const params = new URLSearchParams({ subject, type });
  if (chapter) params.set("chapter", chapter);
  if (audience) params.set("audience", audience);
  return `/api/student/revision-pdf?${params}`;
}
