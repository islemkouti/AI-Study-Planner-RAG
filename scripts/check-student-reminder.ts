import assert from "node:assert/strict";
import { studentReminder, type ReminderChapter } from "../src/lib/studentReminder";

const now = new Date("2026-11-09T12:00:00Z");
const chapters: ReminderChapter[] = [
  { subjectId: "maths", subject: "Mathématiques", chapter: "Suites", progress: 0, courseId: "maths-suites" },
  { subjectId: "physique", subject: "Physique", chapter: "Ondes", progress: 30, courseId: "physique-ondes" },
];
const base = { chapters, activities: [], sessions: [], exam: null, now };
assert.equal(studentReminder({ ...base, chapters: [] }).kind, "setup");
assert.equal(studentReminder({ ...base, chapters: chapters.map(chapter => ({ ...chapter, progress: 0 })) }).kind, "start");
assert.equal(studentReminder(base).target?.subjectId, "maths");
const exam = { titre: "Physique", date: new Date("2026-11-11T10:00:00Z") };
const examReminder = studentReminder({ ...base, exam });
assert.equal(examReminder.kind, "exam");
assert.equal(examReminder.target?.subjectId, "physique");
assert.equal(examReminder.href, "/library?course=physique-ondes");
assert.match(examReminder.badge, /2 jour/);
assert.notEqual(studentReminder({ ...base, exam: { ...exam, date: new Date("2026-11-08T12:00:00Z") } }).kind, "exam");
assert.notEqual(studentReminder({ ...base, exam: { ...exam, date: new Date("2026-12-11T12:00:00Z") } }).kind, "exam");
const failed = { subjectSlug: "physique", chapterName: null, kind: "quiz", score: 20, completedAt: new Date("2026-11-09T10:00:00Z") };
assert.equal(studentReminder({ ...base, activities: [failed] }).kind, "quiz");
assert.equal(studentReminder({ ...base, activities: [failed] }).target?.subjectId, "physique");
const recovered = { ...failed, score: 90, completedAt: new Date("2026-11-09T11:00:00Z") };
assert.notEqual(studentReminder({ ...base, activities: [failed, recovered] }).kind, "quiz");
const scopedFailure = { ...failed, chapterName: "Ondes" };
const otherChapterSuccess = { ...recovered, chapterName: "Autre chapitre" };
assert.equal(studentReminder({ ...base, activities: [scopedFailure, otherChapterSuccess] }).kind, "quiz", "Success in another chapter must not hide a failed chapter quiz");
assert.equal(studentReminder({ ...base, activities: [scopedFailure, recovered] }).kind, "progress", "A later full-subject success supersedes an earlier chapter failure");
assert.notEqual(studentReminder({ ...base, activities: [{ ...failed, subjectSlug: "old-track" }] }).kind, "quiz");
assert.equal(studentReminder({ ...base, sessions: [{ titre: "Physique", debut: new Date("2026-11-09T14:00:00Z"), chapter: "Ondes" }] }).kind, "session");
assert.equal(studentReminder({ ...base, activities: [{ ...failed, kind: "course", score: null, completedAt: new Date("2026-11-04T12:00:00Z") }] }).kind, "resume");
const complete = chapters.map(chapter => ({ ...chapter, progress: 100 }));
assert.equal(studentReminder({ ...base, chapters: complete }).kind, "complete");
assert.equal(studentReminder({ ...base, chapters: complete, activities: [failed] }).kind, "quiz");
const changed = studentReminder({ ...base, chapters: chapters.map(chapter => chapter.subjectId === "maths" ? { ...chapter, progress: 60 } : chapter) });
assert.equal(changed.target?.subjectId, "physique", "Target must change when student progress changes");
assert.ok(studentReminder({ ...base, chapters: [{ ...chapters[0], courseId: undefined }] }).href.startsWith("/subjects?subject="));
console.log("Personalized reminders: exams, quizzes, recovery, schedule, inactivity, start, completion, current track and changing progress OK");
