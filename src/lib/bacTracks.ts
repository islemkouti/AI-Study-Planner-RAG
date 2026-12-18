export const BAC_TRACKS = [
  { id: "technique", name: "Sciences techniques" },
  { id: "mathematiques", name: "Mathématiques" },
  { id: "lettres", name: "Lettres" },
  { id: "sciences-experimentales", name: "Sciences expérimentales" },
  { id: "informatique", name: "Sciences de l’informatique" },
  { id: "sport", name: "Sport" },
] as const;
export type BacTrack = typeof BAC_TRACKS[number]["id"];
export function isBacTrack(value: unknown): value is BacTrack {
  return BAC_TRACKS.some(track => track.id === value);
}
export function validBacAverage(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 10 && value <= 20;
}
export function validBacScore(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 400;
}
export function latestAdmission(scores: Record<string, number | null>) {
  for (const year of Object.keys(scores).sort((a, b) => Number(b) - Number(a))) {
    if (scores[year] != null) return { year: Number(year), score: scores[year]! };
  }
  return null;
}
