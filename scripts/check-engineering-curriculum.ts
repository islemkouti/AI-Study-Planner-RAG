import assert from "node:assert/strict";
import { ENGINEERING_SPECIALTIES } from "../src/lib/engineeringSpecialties";
import { subjectsForProfile, chaptersForProfile, quizForProfile, subjectTitles, hasStudyLevel, canOrient, ALL_CHAPTERS, ALL_SUBJECTS } from "../src/lib/studyProfiles";
import { COURSES } from "../src/lib/courses";
import { firstYearRevisionResources } from "../src/lib/engineeringRevisionResources";
import { firstYearPractice } from "../src/lib/firstYearPractice";
import { RESOURCE_LABELS } from "../src/lib/resourceTypes";

const ids = new Set<string>();
for (const specialty of ENGINEERING_SPECIALTIES) {
  for (const year of [2, 3]) {
    const subjects = subjectsForProfile("ingenieur", year, null, specialty.id);
    const chapters = chaptersForProfile("ingenieur", year, null, specialty.id);
    assert.ok(subjects.length >= 3);
    assert.ok(hasStudyLevel({ studyProfile: "ingenieur", studyYear: year, specialty: specialty.id }));
    assert.equal(canOrient({ studyProfile: "ingenieur", studyYear: year, specialty: specialty.id }), false);
    for (const subject of subjects) {
      assert.ok(!ids.has(subject.id), "Progress shared between specialties or years");
      ids.add(subject.id);
      assert.ok(ALL_SUBJECTS.some(item => item.id === subject.id));
      assert.equal(subject.chapters, chapters[subject.id].length);
      for (const chapter of chapters[subject.id]) {
        assert.ok(ALL_CHAPTERS[subject.id].some(item => item.name === chapter.name));
        assert.equal(COURSES.filter(course => course.subjectId === subject.id && course.chapter === chapter.name).length, 1);
      }
    }
    const quiz = quizForProfile("ingenieur", year, null, specialty.id);
    assert.ok(subjects.some(subject => subject.id === quiz.subjectId));
    assert.equal(quiz.questions.length, quiz.chapters.length);
    quiz.questions.forEach((question, index) => {
      assert.ok(question.options[question.correct]);
      assert.ok(chapters[quiz.subjectId].some(chapter => chapter.name === quiz.chapters[index]));
    });
    console.log(`${specialty.id}, année ${year}: ${subjects.length} matières, ${Object.values(chapters).flat().length} chapitres et fiches`);
  }
}
assert.deepEqual(subjectsForProfile("ingenieur", 2, null, "invalid"), []);
assert.deepEqual(chaptersForProfile("ingenieur", 3, null, null), {});
assert.equal(hasStudyLevel({ studyProfile: "ingenieur", studyYear: 2 }), false);
const firstYearSubjects = subjectsForProfile("ingenieur", 1);
const firstYearChapters = chaptersForProfile("ingenieur", 1);
assert.deepEqual(firstYearSubjects.map(subject => subject.id), ["reseaux", "maths", "algo", "systemes", "bdd", "ing1-python", "ing1-java", "ing1-ro"]);
assert.deepEqual(subjectsForProfile("ingenieur", 1, null, "reseaux"), firstYearSubjects);
assert.equal(subjectTitles(firstYearSubjects).get("Réseaux")?.name, "Réseaux informatiques");
for (const subject of firstYearSubjects) {
  assert.equal(subject.chapters, firstYearChapters[subject.id].length);
  assert.ok(quizForProfile("ingenieur", 1, null, null, { subjectId: subject.id }).questions.length);
  const supports = [...firstYearRevisionResources, ...firstYearPractice].filter(resource => resource.subjectId === subject.id);
  for (const type of Object.keys(RESOURCE_LABELS).filter(type => type !== "COURS")) {
    assert.ok(supports.some(resource => resource.type === type), `${subject.name} is missing ${type}`);
  }
  for (const { name } of firstYearChapters[subject.id]) {
    assert.equal(COURSES.filter(course => course.subjectId === subject.id && course.chapter === name).length, 1);
    assert.ok(quizForProfile("ingenieur", 1, null, null, { subjectId: subject.id, chapter: name }).questions.length);
  }
}
assert.equal(new Set(COURSES.map(course => course.id)).size, COURSES.length);
console.log("Eight curricula, direct access requirements, progress isolation and first-year regression OK");
