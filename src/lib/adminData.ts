import { T } from "@/lib/data";


// ═══════════════════════════════════════════════════════════
// ─── ADMIN SECTION ──────────────────────────────────────────
// ═══════════════════════════════════════════════════════════

// ─── Admin Data ───────────────────────────────────────────

export type AdminStudent = {
  id: number; name: string; email: string; level: string; levelKey?: string;
  joined: string; status: "active" | "inactive"; score: number;
  sessions: number; lastActive: string;
};

export const INITIAL_ADMIN_STUDENTS: AdminStudent[] = [
  { id: 1, name: "Profil fictif 1", email: "demo1@example.com", level: "Cycle Ingénieur – Info", joined: "15 Sep 2025", status: "active", score: 72, sessions: 24, lastActive: "Aujourd'hui" },
  { id: 2, name: "Profil fictif 2", email: "demo2@example.com", level: "Baccalauréat – Sciences", joined: "18 Sep 2025", status: "active", score: 85, sessions: 31, lastActive: "Hier" },
  { id: 3, name: "Profil fictif 3", email: "demo3@example.com", level: "Cycle Ingénieur – Réseaux", joined: "20 Sep 2025", status: "active", score: 61, sessions: 18, lastActive: "Il y a 2 jours" },
  { id: 4, name: "Profil fictif 4", email: "demo4@example.com", level: "Baccalauréat – Lettres", joined: "22 Sep 2025", status: "inactive", score: 45, sessions: 8, lastActive: "Il y a 1 sem." },
  { id: 5, name: "Profil fictif 5", email: "demo5@example.com", level: "Cycle Ingénieur – GC", joined: "25 Sep 2025", status: "active", score: 78, sessions: 22, lastActive: "Aujourd'hui" },
  { id: 6, name: "Profil fictif 6", email: "demo6@example.com", level: "Baccalauréat – Maths", joined: "1 Oct 2025", status: "active", score: 90, sessions: 35, lastActive: "Hier" },
  { id: 7, name: "Profil fictif 7", email: "demo7@example.com", level: "Cycle Ingénieur – Info", joined: "3 Oct 2025", status: "inactive", score: 52, sessions: 11, lastActive: "Il y a 3 jours" },
  { id: 8, name: "Profil fictif 8", email: "demo8@example.com", level: "Baccalauréat – Sciences", joined: "5 Oct 2025", status: "active", score: 68, sessions: 19, lastActive: "Aujourd'hui" },
];

export const ADMIN_MONTHS_DATA = [
  { mois: "Avr", inscrits: 18 }, { mois: "Mai", inscrits: 34 }, { mois: "Juin", inscrits: 62 },
  { mois: "Juil", inscrits: 45 }, { mois: "Aoû", inscrits: 38 }, { mois: "Sep", inscrits: 91 },
  { mois: "Oct", inscrits: 127 },
];

export const ADMIN_PROFILE_PIE = [
  { name: "Cycle Ingénieur", value: 58, color: T.indigo },
  { name: "Baccalauréat", value: 42, color: T.teal },
];

export type AdminSubjectItem = {
  id: string; name: string; color: string; chapterCount: number;
  studentCount: number; avgScore: number; active: boolean;
  chapters: string[]; group: string; custom: boolean;
};

export const AI_HISTORY = [
  { id: 1, type: "Résumé", subject: "Réseaux – DHCP", user: "Étudiant Démo", date: "Aujourd'hui 14:32", tokens: 1240, status: "success" },
  { id: 2, type: "Quiz", subject: "Algorithmique – Graphes", user: "Sana M.", date: "Aujourd'hui 11:15", tokens: 890, status: "success" },
  { id: 3, type: "Planification", subject: "Planning hebdo", user: "Karim B.", date: "Hier 18:05", tokens: 2100, status: "success" },
  { id: 4, type: "Résumé", subject: "Maths – Intégrales", user: "Fatima Z.", date: "Hier 09:40", tokens: 1580, status: "error" },
  { id: 5, type: "Quiz IA", subject: "BDD – SQL", user: "Omar B.", date: "Avant-hier", tokens: 760, status: "success" },
];
