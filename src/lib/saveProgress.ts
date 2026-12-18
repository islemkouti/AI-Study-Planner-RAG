type QuizSelection = { subjectId?: string; chapter?: string; quizId?: string };
export async function saveProgress(activity: ({ type: "quiz"; answers: (number | null)[]; requestId: string } & QuizSelection) | ({ type: "flashcard"; requestId: string; cardIndex: number } & QuizSelection) | { type: "session"; sessionId: number | string } | { type: "course"; courseId: string }) {
  const response = await fetch("/api/student/progress", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(activity),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Impossible de sauvegarder la progression.");
  window.dispatchEvent(new Event("student-progress-updated"));
  return data as { alreadyCompleted?: boolean; points?: number };
}
