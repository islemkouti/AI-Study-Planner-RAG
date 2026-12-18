import { BAC_TRACKS } from "./bacTracks";
import { ENGINEERING_SPECIALTIES } from "./engineeringSpecialties";

export const ADMIN_STUDENT_LEVEL_GROUPS = [
  {
    label: "Baccalauréat",
    options: BAC_TRACKS.map(track => ({
      key: `bac:${track.id}`, label: `Baccalauréat · ${track.name}`,
      studyProfile: "bac", studyYear: null, bacTrack: track.id, specialty: null,
    })),
  },
  {
    label: "Cycle ingénieur · 1re année",
    options: [{ key: "ingenieur:1", label: "1re année · Génie informatique", studyProfile: "ingenieur", studyYear: 1, bacTrack: null, specialty: null }],
  },
  ...([2, 3] as const).map(year => ({
    label: `Cycle ingénieur · ${year}e année`,
    options: ENGINEERING_SPECIALTIES.map(specialty => ({
      key: `ingenieur:${year}:${specialty.id}`, label: `${year}e année · ${specialty.name}`,
      studyProfile: "ingenieur", studyYear: year, bacTrack: null, specialty,
    })),
  })),
] as const;

export const UNASSIGNED_LEVEL = { key: "unassigned", label: "Non renseigné", studyProfile: null, studyYear: null, bacTrack: null, specialty: null };
const options = ADMIN_STUDENT_LEVEL_GROUPS.flatMap(group => [...group.options]);

export const studentPathSelect = {
  studyProfile: true, studyYear: true, bacTrack: true, filiere: { select: { slug: true } },
} as const;

export function findAdminStudentLevel(key: unknown) {
  return key === UNASSIGNED_LEVEL.key ? UNASSIGNED_LEVEL : options.find(option => option.key === key);
}

export function adminStudentPath(student: { studyProfile: string | null; studyYear: number | null; bacTrack: string | null; filiere: { slug: string } | null }) {
  const current = options.find(option => option.studyProfile === student.studyProfile &&
    option.studyYear === student.studyYear && option.bacTrack === student.bacTrack &&
    (option.studyProfile !== "ingenieur" || option.studyYear === 1 || option.specialty?.id === student.filiere?.slug));
  return { levelKey: current?.key ?? UNASSIGNED_LEVEL.key, level: current?.label ?? UNASSIGNED_LEVEL.label };
}
