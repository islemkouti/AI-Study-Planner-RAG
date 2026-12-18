export type RawQuestion = [question: string, correct: string, wrong1: string, wrong2: string, explanation: string];
export type TopicBank = Record<string, RawQuestion[]>;
export type PracticeQuestion = { id: string; question: string; options: string[]; correct: number; explanation: string; hint: string; difficulty: "Compréhension" | "Application" };
export type PracticeQuiz = { id: string; title?: string; subjectId: string; subjectName: string; chapter: string; questions: PracticeQuestion[]; chapters: string[] };
