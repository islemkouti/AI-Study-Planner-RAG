import { ALL_CHAPTERS } from "../src/lib/studyProfiles";
import { rawQuestionsForChapter } from "../src/lib/quizzes/catalogue";
console.log("Missing:", [...new Set(Object.values(ALL_CHAPTERS).flat().map(chapter => chapter.name))].filter(name => !rawQuestionsForChapter(name).length));
