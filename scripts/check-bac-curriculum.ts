import assert from "node:assert/strict";
import { BAC_TRACKS } from "../src/lib/bacTracks";
import { subjectsForProfile, chaptersForProfile, quizForProfile, ALL_SUBJECTS, ALL_CHAPTERS } from "../src/lib/studyProfiles";
import { COURSES } from "../src/lib/courses";

const allIds = new Set<string>();
for (const { id: track } of BAC_TRACKS) {
  const subjects = subjectsForProfile("bac", null, track);
  const chapters = chaptersForProfile("bac", null, track);
  assert.ok(subjects.length >= 9, `${track}: missing subjects`);
  for (const subject of subjects) {
    assert.ok(!allIds.has(subject.id), `${track}: progress shared across tracks`);
    allIds.add(subject.id);
    assert.equal(subject.chapters, chapters[subject.id].length);
    assert.ok(ALL_SUBJECTS.some(s => s.id === subject.id));
    const courses = COURSES.filter(course => course.subjectId === subject.id);
    assert.equal(courses.length, subject.chapters, `${subject.id}: missing lesson`);
    assert.equal(new Set(courses.map(course => course.id)).size, courses.length);
    for (const chapter of chapters[subject.id]) {
      assert.ok(courses.some(course => course.chapter === chapter.name && course.sections.length >= 2));
      assert.ok(ALL_CHAPTERS[subject.id].some(item => item.name === chapter.name));
    }
  }
  const quiz = quizForProfile("bac", null, track);
  assert.ok(subjects.some(s => s.id === quiz.subjectId));
  for (const chapter of quiz.chapters) assert.ok(chapters[quiz.subjectId].some(item => item.name === chapter));
  console.log(`${track}: ${subjects.length} matières, ${Object.values(chapters).flat().length} chapitres avec fiches`);
}
const names = (track: string) => subjectsForProfile("bac", null, track).map(subject => subject.name);
for (const name of ["Mathématiques", "Sciences physiques (physique et chimie)", "Génie électrique", "Génie mécanique", "Philosophie", "Arabe", "Français", "Anglais"]) assert.ok(names("technique").includes(name));
for (const track of ["mathematiques", "sciences-experimentales", "lettres", "informatique", "sport"]) assert.ok(!names(track).includes("Génie électrique"));
assert.ok(names("lettres").includes("Histoire") && names("lettres").includes("Géographie"));
assert.ok(names("sport").includes("Sciences biologiques"));
assert.ok(names("informatique").includes("Algorithmique et programmation"));
assert.ok(names("informatique").includes("Systèmes et technologies de l’informatique"));
assert.deepEqual(subjectsForProfile("bac", null, "invalid"), []);
assert.ok(subjectsForProfile("ingenieur", 1).every(subject => !subject.id.startsWith("bac-")));
assert.deepEqual(subjectsForProfile("ingenieur", 2), []);
assert.ok(subjectsForProfile("ingenieur", 3, null, "genie-logiciel").length >= 3);
console.log("Curriculum, course coverage, quiz mapping and engineering regression checks OK");
