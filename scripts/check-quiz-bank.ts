import assert from "node:assert/strict";
import { BAC_TRACKS } from "../src/lib/bacTracks";
import { ENGINEERING_SPECIALTIES } from "../src/lib/engineeringSpecialties";
import { subjectsForProfile, chaptersForProfile, quizForProfile } from "../src/lib/studyProfiles";
import { COURSES } from "../src/lib/courses";
import { rawQuestionsForChapter, REVISION_QUESTION_COUNT } from "../src/lib/quizzes/catalogue";

const profiles = [
  ...BAC_TRACKS.map(track => ({ profile: "bac", year: null, track: track.id, specialty: null })),
  { profile: "ingenieur", year: 1, track: null, specialty: null },
  ...ENGINEERING_SPECIALTIES.flatMap(specialty => [2, 3].map(year => ({ profile: "ingenieur", year, track: null, specialty: specialty.id }))),
];
const uniqueTopics = new Set<string>();
const courseKeys = new Set<string>();
let selectedQuizzes = 0, questionCount = 0;
for (const profile of profiles) {
  const args = [profile.profile, profile.year, profile.track, profile.specialty] as const;
  const subjects = subjectsForProfile(...args);
  const catalogue = chaptersForProfile(...args);
  const firstYear = profile.profile === "ingenieur" && profile.year === 1;
  for (const subject of subjects) {
    const all = quizForProfile(...args, { subjectId: subject.id });
    if (firstYear) {
      assert.equal(all.questions.length, REVISION_QUESTION_COUNT);
      assert.deepEqual(new Set(all.chapters), new Set(catalogue[subject.id].map(item => item.name)));
    } else {
      assert.ok(all.questions.length >= catalogue[subject.id].length * 2);
    }
    for (const chapter of catalogue[subject.id]) {
      uniqueTopics.add(chapter.name);
      courseKeys.add(`${subject.id}:${chapter.name}`);
      const quiz = quizForProfile(...args, { subjectId: subject.id, chapter: chapter.name });
      assert.ok(quiz.id);
      assert.equal(quiz.subjectId, subject.id);
      assert.ok(quiz.questions.length >= 2, `${subject.id}: ${chapter.name}`);
      if (firstYear) assert.equal(quiz.questions.length, REVISION_QUESTION_COUNT, chapter.name);
      assert.equal(new Set(quiz.questions.map(question => question.question)).size, quiz.questions.length);
      assert.ok(quiz.chapters.every(name => name === chapter.name));
      assert.deepEqual(quiz, quizForProfile(...args, { subjectId: subject.id, chapter: chapter.name }), "Quiz reconstruction must be deterministic");
      for (const question of quiz.questions) {
        assert.equal(new Set(question.options).size, question.options.length);
        assert.ok(question.correct >= 0 && question.correct < question.options.length);
        assert.ok(question.question.trim() && question.explanation.trim() && question.hint.trim(), `Incomplete content: ${question.id}`);
      }
      const raw = rawQuestionsForChapter(chapter.name, firstYear);
      quiz.questions.forEach((question, index) => assert.equal(question.options[question.correct], raw[index][1], "Answer rotation changed the correct answer"));
      assert.ok(new Set(quiz.questions.map(question => question.difficulty)).size >= 2);
      selectedQuizzes++; questionCount += quiz.questions.length;
    }
  }
  assert.equal(quizForProfile(...args, { subjectId: "forbidden" }).questions.length, 0);
  assert.equal(quizForProfile(...args, { subjectId: subjects[0].id, chapter: "not-a-chapter" }).questions.length, 0);
}
for (const course of COURSES) {
  if (courseKeys.has(`${course.subjectId}:${course.chapter}`)) assert.ok(rawQuestionsForChapter(course.chapter, course.subjectId.startsWith("ing1-")).length >= 2);
}
console.log(`${profiles.length} profils, ${selectedQuizzes} quiz de chapitre, ${questionCount} questions accessibles, ${uniqueTopics.size} thèmes distincts`);
console.log("Every current subject/chapter covered; deterministic scoring, answer uniqueness, course links and profile boundaries OK");
