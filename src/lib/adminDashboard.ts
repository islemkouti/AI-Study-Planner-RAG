export type AdminDashboardData = {
  studentsBySubject: { name: string; count: number }[];
  indicators: AdminIndicators;
  totals: { students: number; newStudents: number; subjects: number; inactiveSubjects: number; resources: number; newResources: number; quizzes: number; newQuizzes: number };
  learning: {
    activeStudents: number;
    completedQuizzes: number;
    averageScore: number | null;
    validatedSessions: number;
    studyMinutes: number;
    badgeRecipients: number;
    badges: { id: string; label: string; icon: string; count: number }[];
  };
  updatedAt: string;
  months: { mois: string; inscrits: number }[];
  profiles: { name: string; count: number; value: number; color: string }[];
  recentUsers: { id: number; name: string; email: string; level: string; joined: string; status: "active" | "inactive" }[];
};

export type AdminIndicators = {
  aiStudents: number;
  aiFailureRate: number | null;
  staleMessages: number;
  popularSubjects: { id: number; name: string; count: number }[];
};
