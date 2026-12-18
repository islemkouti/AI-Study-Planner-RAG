import { buildPracticeQuiz } from "@/lib/quizzes/catalogue";
import { ENGINEERING_SPECIALTIES, isEngineeringSpecialty } from "@/lib/engineeringSpecialties";
import { engineeringCatalogue, ENGINEERING_SUBJECTS, ENGINEERING_CHAPTERS } from "@/lib/engineeringCurriculum";
import { BAC_TRACKS, isBacTrack, validBacAverage, validBacScore } from "@/lib/bacTracks";
import { bacSubjects, bacChapters, BAC_SUBJECTS_BY_TRACK, BAC_TRACK_CHAPTERS } from "@/lib/bacCurriculum";
import { SUBJECTS, CHAPTERS, T } from "@/lib/data";
import { FIRST_YEAR_CHAPTERS, FIRST_YEAR_SUBJECTS } from "@/lib/firstYearCurriculum";

export type StudyProfile = "bac" | "ingenieur";
export const PROFILE_LABELS = { bac: "Baccalauréat", ingenieur: "Cycle ingénieur" };
const makeChapter = (name: string) => ({ name, progress: 0, sessions: 0, status: "non-evalue" as const });
export const BAC_CHAPTERS: typeof CHAPTERS = {
  "bac-maths": ["Fonctions et dérivées", "Suites numériques", "Probabilités"].map(makeChapter),
  "bac-physique": ["Mécanique", "Électricité", "Ondes"].map(makeChapter),
  "bac-svt": ["Génétique", "Immunité", "Géologie"].map(makeChapter),
  "bac-informatique": ["Algorithmique de base", "Programmation", "Structures de données"].map(makeChapter),
  "bac-philosophie": ["La liberté", "La vérité", "La justice"].map(makeChapter),
};
const BAC_SUBJECTS = [
  { ...SUBJECTS[1], id: "bac-maths", name: "Mathématiques" },
  { ...SUBJECTS[3], id: "bac-physique", name: "Sciences physiques" },
  { ...SUBJECTS[4], id: "bac-svt", name: "Sciences naturelles", color: T.green, bg: T.greenLight },
  { ...SUBJECTS[2], id: "bac-informatique", name: "Informatique" },
  { ...SUBJECTS[0], id: "bac-philosophie", name: "Philosophie" },
].map(s => ({ ...s, chapters: BAC_CHAPTERS[s.id].length }));
export type StudyLevel = { studyProfile?: string | null; studyYear?: number | null; specialty?: string | null; bacObtained?: boolean | null; bacTrack?: string | null; bacAverage?: number | null; bacScore?: number | null };
export function hasStudyLevel(user: StudyLevel | null | undefined) {
  return user?.studyProfile === "ingenieur" ? (user.studyYear === 1 || ([2, 3].includes(user.studyYear ?? 0) && isEngineeringSpecialty(user.specialty)))
    : user?.studyProfile === "bac" && typeof user.bacObtained === "boolean" && isBacTrack(user.bacTrack) && (!user.bacObtained || (validBacAverage(user.bacAverage) && validBacScore(user.bacScore)));
}
export function canOrient(user: StudyLevel | null | undefined) {
  return user?.studyProfile === "bac" && user.bacObtained === true
    || user?.studyProfile === "ingenieur" && user.studyYear === 1;
}
export function studyLevelLabel(user: StudyLevel | null | undefined) {
  return user?.studyProfile === "ingenieur" ? `Cycle ingénieur · ${user.studyYear === 1 ? "1re année · Génie informatique" : `${user.studyYear}e année${isEngineeringSpecialty(user.specialty) ? ` · ${ENGINEERING_SPECIALTIES.find(s => s.id === user.specialty)?.name}` : ""}`}`
    : `${user?.bacObtained ? "Baccalauréat obtenu" : "Préparation au baccalauréat"}${isBacTrack(user?.bacTrack) ? ` · ${BAC_TRACKS.find(track => track.id === user.bacTrack)?.name}` : ""}`;
}
const YEAR3_SUBJECTS = [
  { ...SUBJECTS[0], id: "ing3-distribue", name: "Systèmes distribués", chapters: 3 },
  { ...SUBJECTS[4], id: "ing3-architecture", name: "Architecture logicielle", chapters: 3 },
];
const YEAR3_CHAPTERS: typeof CHAPTERS = {
  "ing3-distribue": ["Communication et réplication", "Cohérence des données", "Tolérance aux pannes"].map(makeChapter),
  "ing3-architecture": ["Modularité", "Architecture en couches", "Tests et qualité"].map(makeChapter),
};
export function subjectsForProfile(profile: string | null, year?: number | null, bacTrack?: string | null, specialty?: string | null) {
  if (profile === "bac") return bacSubjects(bacTrack);
  if (year === 2 || year === 3) return engineeringCatalogue(year, specialty)?.subjects ?? [];
  if (profile === "ingenieur" && year === 1) return FIRST_YEAR_SUBJECTS;
  return SUBJECTS.filter(subject => ["maths", "algo", "systemes"].includes(subject.id));
}
export function chaptersForProfile(profile: string | null, year?: number | null, bacTrack?: string | null, specialty?: string | null) {
  if (profile === "bac") return bacChapters(bacTrack);
  if (year === 2 || year === 3) return engineeringCatalogue(year, specialty)?.chapters ?? {};
  if (profile === "ingenieur" && year === 1) return FIRST_YEAR_CHAPTERS;
  return Object.fromEntries(subjectsForProfile(profile, year, bacTrack, specialty)
    .map(subject => [subject.id, CHAPTERS[subject.id]]));
}
export function subjectTitles(subjects: typeof SUBJECTS) {
  const titles = new Map(subjects.map(subject => [subject.name, subject]));
  const networks = subjects.find(subject => subject.id === "reseaux");
  if (networks) titles.set("Réseaux", networks);
  return titles;
}

export const ALL_SUBJECTS = [...BAC_SUBJECTS, ...Object.values(BAC_SUBJECTS_BY_TRACK).flat(), ...FIRST_YEAR_SUBJECTS, ...YEAR3_SUBJECTS, ...ENGINEERING_SUBJECTS];
export const ALL_CHAPTERS = { ...FIRST_YEAR_CHAPTERS, ...BAC_CHAPTERS, ...BAC_TRACK_CHAPTERS, ...YEAR3_CHAPTERS, ...ENGINEERING_CHAPTERS };

export function quizForProfile(profile: string | null, year?: number | null, bacTrack?: string | null, specialty?: string | null, selection?: { subjectId?: string; chapter?: string }) {
  const subjects = subjectsForProfile(profile, year, bacTrack, specialty);
  const chapters = chaptersForProfile(profile, year, bacTrack, specialty);
  const fallback = profile === "bac" ? subjects.find(subject => subject.id.endsWith("-maths")) : year === 1 || !year ? subjects.find(subject => subject.id === "algo") : subjects[0];
  const subject = selection?.subjectId !== undefined ? subjects.find(subject => subject.id === selection.subjectId) : fallback ?? subjects[0];
  return buildPracticeQuiz(subject, subject ? (chapters[subject.id] ?? []).map(chapter => chapter.name) : [],
    selection?.chapter ?? "all", profile === "ingenieur" && year === 1);
}
