import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BAC_TRACKS } from "../src/lib/bacTracks";
import { ENGINEERING_SPECIALTIES } from "../src/lib/engineeringSpecialties";
import { subjectsForProfile, chaptersForProfile, quizForProfile } from "../src/lib/studyProfiles";

const profiles = [
  ...BAC_TRACKS.map(track => ({ profile: "bac", year: null, track: track.id, specialty: null, label: `Baccalauréat · ${track.name}` })),
  { profile: "ingenieur", year: 1, track: null, specialty: null, label: "Cycle ingénieur · 1re année · tronc commun" },
  ...ENGINEERING_SPECIALTIES.flatMap(specialty => [2, 3].map(year => ({ profile: "ingenieur", year, track: null, specialty: specialty.id, label: `Cycle ingénieur · ${year}e année · ${specialty.name}` }))),
];
const rows: (string | number)[][] = [["Profil", "Matière", "Chapitre", "Type", "Question", "Choix A", "Choix B", "Choix C", "Bonne réponse", "Explication"]];
for (const profile of profiles) {
  const args = [profile.profile, profile.year, profile.track, profile.specialty] as const;
  const subjects = subjectsForProfile(...args);
  const chapters = chaptersForProfile(...args);
  for (const subject of subjects) for (const chapter of chapters[subject.id]) {
    const quiz = quizForProfile(...args, { subjectId: subject.id, chapter: chapter.name });
    for (const question of quiz.questions) rows.push([profile.label, subject.name, chapter.name, question.difficulty, question.question, ...question.options, String.fromCharCode(65 + question.correct), question.explanation]);
  }
}
const destination = resolve("docs/banque-quiz.csv");
mkdirSync(resolve("docs"), { recursive: true });
const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(";")).join("\r\n");
writeFileSync(destination, `\uFEFF${csv}\r\n`, "utf8");
console.log(`${rows.length - 1} questions par contexte exportées dans docs/banque-quiz.csv`);
