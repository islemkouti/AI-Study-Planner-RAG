import assert from "node:assert/strict";
import { ENGINEERING_SPECIALTIES, ENGINEERING_ORIENTATION_QUESTIONS as questions, engineeringOrientationSummary as summary, orientationResults as results, validOrientationAnswers } from "../src/lib/engineeringSpecialties";
import { canOrient } from "../src/lib/studyProfiles";

assert.equal(questions.length, 12);
for (const question of questions) {
  assert.ok(question.context && question.theme);
  assert.equal(question.options.length, 5);
  for (const specialty of ENGINEERING_SPECIALTIES) assert.equal(question.options.filter(option => option.specialty === specialty.id).length, 1);
  for (const option of question.options) assert.ok(option.detail && option.detail.length > 40);
  assert.ok(!question.question.slice(0, -1).includes("?"), "Text encoding damaged");
}
for (const specialty of ENGINEERING_SPECIALTIES) {
  const answers = questions.map(() => specialty.id);
  assert.ok(validOrientationAnswers("ingenieur", answers));
  assert.deepEqual(summary(answers).leaders, [specialty.id]);
  const ranking = results("ingenieur", answers);
  assert.equal(ranking[0].id, specialty.id);
  assert.equal(ranking[0].match, 100);
}
const undecided = questions.map(() => "indecis");
assert.ok(validOrientationAnswers("ingenieur", undecided));
assert.deepEqual(summary(undecided).leaders, []);
assert.ok(results("ingenieur", undecided).every(result => result.match === 0));
const balanced = questions.map((_, index) => ENGINEERING_SPECIALTIES[index % 4].id);
assert.equal(summary(balanced).leaders.length, 4);
assert.ok(results("ingenieur", balanced).every(result => result.match === 25));
const partlyUndecided = [...undecided];
partlyUndecided[0] = "reseaux";
partlyUndecided[1] = "business-intelligence";
assert.equal(summary(partlyUndecided).expressed, 2);
assert.equal(summary(partlyUndecided).undecided, 10);
assert.deepEqual(summary(partlyUndecided).leaders.sort(), ["business-intelligence", "reseaux"]);
assert.equal(results("ingenieur", partlyUndecided).filter(result => result.match === 50).length, 2);
partlyUndecided[1] = "reseaux";
assert.deepEqual(summary(partlyUndecided).leaders, ["reseaux"]);
for (const input of [null, {}, [], undecided.slice(1), [...undecided, "reseaux"], questions.map(() => "invalid"), new Array(12)]) assert.equal(validOrientationAnswers("ingenieur", input), false);
assert.ok(canOrient({ studyProfile: "ingenieur", studyYear: 1 }));
assert.ok(!canOrient({ studyProfile: "ingenieur", studyYear: 2 }));
assert.ok(!canOrient({ studyProfile: "ingenieur", studyYear: 3 }));
console.log("12 balanced scenarios; four specialties, ties, indecision, edited answers, API validation and year restrictions OK");
