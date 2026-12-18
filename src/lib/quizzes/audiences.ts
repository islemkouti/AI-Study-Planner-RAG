import { BAC_TRACKS, isBacTrack } from "@/lib/bacTracks";
import { ENGINEERING_SPECIALTIES, isEngineeringSpecialty } from "@/lib/engineeringSpecialties";
import { chaptersForProfile, subjectsForProfile, type StudyLevel } from "@/lib/studyProfiles";

export const QUIZ_AUDIENCES = [
  ...BAC_TRACKS.map(track => ({ key: `bac:${track.id}`, profile: "bac" as const, year: null, label: track.name })),
  { key: "ingenieur:1", profile: "ingenieur" as const, year: 1, label: "Tronc commun" },
  ...[2, 3].flatMap(year => ENGINEERING_SPECIALTIES.map(specialty => ({
    key: `ingenieur:${year}:${specialty.id}`, profile: "ingenieur" as const, year, label: specialty.name,
  }))),
];

export function quizAudienceForStudent(profile: StudyLevel) {
  if (profile.studyProfile === "bac" && isBacTrack(profile.bacTrack)) return `bac:${profile.bacTrack}`;
  if (profile.studyProfile !== "ingenieur") return null;
  if (profile.studyYear === 1) return "ingenieur:1";
  if ([2, 3].includes(profile.studyYear ?? 0) && isEngineeringSpecialty(profile.specialty)) {
    return `ingenieur:${profile.studyYear}:${profile.specialty}`;
  }
  return null;
}

export function quizAudienceProfile(key: string) {
  const audience = QUIZ_AUDIENCES.find(item => item.key === key);
  if (!audience) return null;
  const [, track, specialty] = key.split(":");
  return { studyProfile: audience.profile, studyYear: audience.year, bacTrack: audience.profile === "bac" ? track : null, specialty };
}

export function quizAudienceCatalogue(key: string) {
  const profile = quizAudienceProfile(key);
  if (!profile) return null;
  return {
    subjects: subjectsForProfile(profile.studyProfile, profile.studyYear, profile.bacTrack, profile.specialty),
    chapters: chaptersForProfile(profile.studyProfile, profile.studyYear, profile.bacTrack, profile.specialty),
  };
}

export function quizAudienceLabel(key: string) {
  const audience = QUIZ_AUDIENCES.find(item => item.key === key);
  if (!audience) return key;
  if (audience.profile === "bac") return `Baccalauréat · ${audience.label}`;
  return `${audience.year === 1 ? "1re" : `${audience.year}e`} année · ${audience.label}`;
}

export type ManualQuizItem = { id: number; titre: string; audienceKey: string | null; subject: string; chapter: string | null; questionCount: number };
