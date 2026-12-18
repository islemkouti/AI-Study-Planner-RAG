import {
  BookOpen,
  Brain,
  TrendingUp,
  Cpu,
  Network,
  Building,
  Factory,
  Zap,
  Lightbulb,
  Layers,
  Wifi,
  Database,
  Hash,
  Globe,
  Monitor,
  PenLine
} from "lucide-react";

export const T = {
  indigo: "#4F46E5",
  indigoLight: "#EEF2FF",
  indigoMid: "#818CF8",
  teal: "#14B8A6",
  tealLight: "#CCFBF1",
  amber: "#F59E0B",
  amberLight: "#FEF3C7",
  green: "#22C55E",
  greenLight: "#DCFCE7",
  orange: "#F97316",
  orangeLight: "#FFEDD5",
  red: "#EF4444",
  redLight: "#FEE2E2",
  purple: "#8B5CF6",
  purpleLight: "#EDE9FE",
  bg: "#F8FAFC",
  bgDark: "#0F172A",
  card: "#FFFFFF",
  cardDark: "#1E293B",
  border: "#E2E8F0",
  borderDark: "#334155",
  text: "#0F172A",
  textDark: "#F1F5F9",
  muted: "#64748B",
  mutedDark: "#94A3B8",
};

export const SUBJECTS = [
  { id: "reseaux", name: "Réseaux", color: T.indigo, bg: T.indigoLight, icon: Wifi, progress: 0, chapters: 6, nextSession: "Aucune séance planifiée" },
  { id: "maths", name: "Mathématiques", color: T.teal, bg: T.tealLight, icon: Hash, progress: 0, chapters: 8, nextSession: "Aucune séance planifiée" },
  { id: "algo", name: "Algorithmique", color: T.amber, bg: T.amberLight, icon: Cpu, progress: 0, chapters: 7, nextSession: "Aucune séance planifiée" },
  { id: "systemes", name: "Systèmes d'exploitation", color: T.orange, bg: T.orangeLight, icon: Monitor, progress: 0, chapters: 5, nextSession: "Aucune séance planifiée" },
  { id: "bdd", name: "Bases de données", color: T.purple, bg: T.purpleLight, icon: Database, progress: 0, chapters: 6, nextSession: "Aucune séance planifiée" },
];

export const CHAPTERS: Record<string, { name: string; progress: number; status: "non-evalue" | "moyen" | "faible" | "non-evalue"; sessions: number }[]> = {
  reseaux: [
    { name: "IP Addressing", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "DHCP", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Routage", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "VLAN", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "DNS", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Firewall", progress: 0, status: "non-evalue", sessions: 0 },
  ],
  maths: [
    { name: "Algèbre linéaire", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Analyse réelle", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Probabilités", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Statistiques", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Suites & séries", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Intégrales", progress: 0, status: "non-evalue", sessions: 0 },
  ],
  algo: [
    { name: "Tri & recherche", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Graphes", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Complexité", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Récursivité", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Arbres", progress: 0, status: "non-evalue", sessions: 0 },
  ],
  systemes: [
    { name: "Processus & threads", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Mémoire virtuelle", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Systèmes de fichiers", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Synchronisation", progress: 0, status: "non-evalue", sessions: 0 },
  ],
  bdd: [
    { name: "Modèle relationnel", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "SQL avancé", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Normalisation", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "Transactions", progress: 0, status: "non-evalue", sessions: 0 },
    { name: "NoSQL", progress: 0, status: "non-evalue", sessions: 0 },
  ],
};

export const QUIZ_QUESTIONS = [
  {
    question: "Quel protocole est utilisé pour attribuer automatiquement une adresse IP à un hôte ?",
    options: ["ARP", "DHCP", "DNS", "ICMP"],
    correct: 1,
    explanation: "DHCP (Dynamic Host Configuration Protocol) est le protocole qui attribue automatiquement des adresses IP, des masques de sous-réseau et d'autres paramètres réseau aux clients sur un réseau.",
    hint: "Ce protocole commence par 'D' et signifie 'Dynamic Host...'",
  },
  {
    question: "Quelle est la plage d'adresses IP réservée pour les réseaux privés de classe C ?",
    options: ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "169.254.0.0/16"],
    correct: 2,
    explanation: "La plage 192.168.0.0/16 est réservée pour les réseaux privés de classe C selon la RFC 1918.",
    hint: "Pensez aux adresses que votre box internet utilise généralement...",
  },
  {
    question: "Combien de bits composent une adresse IPv4 ?",
    options: ["16 bits", "32 bits", "64 bits", "128 bits"],
    correct: 1,
    explanation: "Une adresse IPv4 est composée de 32 bits, représentée en quatre octets séparés par des points (notation décimale pointée).",
    hint: "Elle est représentée par 4 groupes de chiffres séparés par des points.",
  },
  {
    question: "Quel est le rôle du protocole ARP ?",
    options: [
      "Résoudre les noms de domaine en adresses IP",
      "Chiffrer les communications réseau",
      "Résoudre les adresses IP en adresses MAC",
      "Router les paquets entre réseaux",
    ],
    correct: 2,
    explanation: "ARP (Address Resolution Protocol) permet de résoudre une adresse IP (couche 3) en adresse MAC (couche 2) sur un réseau local.",
    hint: "Il fait le lien entre la couche réseau et la couche liaison.",
  },
  {
    question: "Qu'est-ce qu'un VLAN ?",
    options: [
      "Un réseau virtuel privé sécurisé",
      "Un réseau local virtuel qui segmente logiquement un réseau physique",
      "Un protocole de routage dynamique",
      "Un système de détection d'intrusion",
    ],
    correct: 1,
    explanation: "Un VLAN (Virtual Local Area Network) est un réseau local virtuel qui permet de segmenter logiquement un réseau physique en plusieurs réseaux indépendants, améliorant sécurité et performances.",
    hint: "Il permet de créer des segments logiques sur un même switch.",
  },
];

export const ORIENTATION_QUESTIONS = [
  {
    question: "Quelle activité vous passionne le plus ?",
    options: [
      { label: "Écrire, analyser des textes et argumenter", icon: PenLine, specialty: "lettres" },
      { label: "Résoudre des problèmes mathématiques complexes", icon: Hash, specialty: "maths" },
      { label: "Programmer et développer des logiciels", icon: Cpu, specialty: "informatique" },
      { label: "Concevoir des structures et systèmes physiques", icon: Building, specialty: "genie_civil" },
    ],
  },
  {
    question: "Dans quel environnement professionnel vous projetez-vous ?",
    options: [
      { label: "Enseignement, recherche, journalisme", icon: BookOpen, specialty: "lettres" },
      { label: "Finance, actuariat, recherche scientifique", icon: TrendingUp, specialty: "maths" },
      { label: "Développement logiciel, cybersécurité, IA", icon: Monitor, specialty: "informatique" },
      { label: "Construction, télécoms, énergie", icon: Zap, specialty: "genie_civil" },
    ],
  },
  {
    question: "Comment abordez-vous la résolution de problèmes ?",
    options: [
      { label: "Intuition et créativité", icon: Lightbulb, specialty: "lettres" },
      { label: "Raisonnement logique et démonstration", icon: Brain, specialty: "maths" },
      { label: "Algorithmes et expérimentation code", icon: Layers, specialty: "informatique" },
      { label: "Calcul, simulation et prototypage", icon: Factory, specialty: "genie_civil" },
    ],
  },
  {
    question: "Quelle matière préférez-vous ?",
    options: [
      { label: "Philosophie / Littérature / Histoire", icon: BookOpen, specialty: "lettres" },
      { label: "Mathématiques / Physique", icon: Hash, specialty: "maths" },
      { label: "Informatique / Algorithmique", icon: Cpu, specialty: "informatique" },
      { label: "Chimie / Sciences de l'ingénieur", icon: Globe, specialty: "genie_civil" },
    ],
  },
  {
    question: "Quel type de projet vous enthousiasme ?",
    options: [
      { label: "Écrire un roman ou un article de fond", icon: PenLine, specialty: "lettres" },
      { label: "Modéliser un phénomène physique", icon: Network, specialty: "maths" },
      { label: "Créer une application mobile", icon: Cpu, specialty: "informatique" },
      { label: "Concevoir un pont ou un réseau électrique", icon: Zap, specialty: "genie_civil" },
    ],
  },
];

export const SPECIALTY_RESULTS: Record<string, { name: string; match: number; color: string; description: string }[]> = {
  informatique: [
    { name: "Informatique", match: 94, color: T.indigo, description: "Développement logiciel, IA, systèmes" },
    { name: "Réseaux & Télécoms", match: 72, color: T.teal, description: "Infrastructure, protocoles, sécurité" },
    { name: "Mathématiques", match: 58, color: T.amber, description: "Analyse, algèbre, probabilités" },
    { name: "Génie Civil", match: 22, color: T.orange, description: "Construction, topographie" },
    { name: "Lettres", match: 15, color: T.purple, description: "Littérature, communication" },
  ],
  maths: [
    { name: "Mathématiques", match: 91, color: T.teal, description: "Analyse, algèbre, probabilités" },
    { name: "Informatique", match: 68, color: T.indigo, description: "Développement logiciel, IA" },
    { name: "Réseaux & Télécoms", match: 55, color: T.purple, description: "Infrastructure, protocoles" },
    { name: "Génie Civil", match: 45, color: T.orange, description: "Construction, topographie" },
    { name: "Lettres", match: 20, color: T.amber, description: "Littérature, communication" },
  ],
  genie_civil: [
    { name: "Génie Civil", match: 89, color: T.orange, description: "Construction, topographie, BTP" },
    { name: "Génie Électrique", match: 71, color: T.amber, description: "Électronique, énergie" },
    { name: "Mathématiques", match: 60, color: T.teal, description: "Calcul, modélisation" },
    { name: "Informatique", match: 40, color: T.indigo, description: "Logiciels, simulation" },
    { name: "Lettres", match: 12, color: T.purple, description: "Communication" },
  ],
  lettres: [
    { name: "Lettres & Sciences Humaines", match: 92, color: T.purple, description: "Littérature, philo, communication" },
    { name: "Économie", match: 65, color: T.amber, description: "Gestion, finance, commerce" },
    { name: "Mathématiques", match: 38, color: T.teal, description: "Analyse, statistiques" },
    { name: "Informatique", match: 25, color: T.indigo, description: "Digital, création web" },
    { name: "Génie Civil", match: 10, color: T.orange, description: "Construction" },
  ],
};

export const PROGRESS_DATA = [
  { sem: "S1", score: 45, heures: 8 },
  { sem: "S2", score: 52, heures: 10 },
  { sem: "S3", score: 48, heures: 7 },
  { sem: "S4", score: 61, heures: 12 },
  { sem: "S5", score: 67, heures: 11 },
  { sem: "S6", score: 73, heures: 14 },
  { sem: "S7", score: 79, heures: 13 },
];

export const HOURS_DATA = [
  { matière: "Réseaux", heures: 12, color: T.indigo },
  { matière: "Maths", heures: 8, color: T.teal },
  { matière: "Algo", heures: 6, color: T.amber },
  { matière: "Systèmes", heures: 9, color: T.orange },
  { matière: "BDD", heures: 5, color: T.purple },
];

export const QUIZ_SCORE_DATA = [
  { date: "15 Sep", score: 60 },
  { date: "18 Sep", score: 65 },
  { date: "22 Sep", score: 72 },
  { date: "25 Sep", score: 68 },
  { date: "28 Sep", score: 78 },
  { date: "2 Oct", score: 82 },
  { date: "5 Oct", score: 88 },
];

export const RADAR_DATA = [
  { chapter: "IP", score: 85 },
  { chapter: "DHCP", score: 42 },
  { chapter: "Routage", score: 56 },
  { chapter: "VLAN", score: 78 },
  { chapter: "DNS", score: 63 },
  { chapter: "Firewall", score: 38 },
];

export const READINESS_DATA = [
  { name: "Fort", value: 40, color: T.green },
  { name: "Moyen", value: 35, color: T.orange },
  { name: "Faible", value: 25, color: T.red },
];

export const CALENDAR_EVENTS = [
  { id: 1, day: 1, start: 9, duration: 1.5, subject: "Réseaux", chapter: "DHCP", type: "cours", color: T.indigo },
  { id: 2, day: 1, start: 11, duration: 1, subject: "Algorithmique", chapter: "Graphes", type: "quiz", color: T.amber },
  { id: 3, day: 2, start: 14, duration: 2, subject: "Mathématiques", chapter: "Intégrales", type: "TD", color: T.teal },
  { id: 4, day: 3, start: 9, duration: 1.5, subject: "BDD", chapter: "SQL avancé", type: "TP", color: T.purple },
  { id: 5, day: 3, start: 14, duration: 1, subject: "Réseaux", chapter: "VLAN", type: "révision", color: T.indigo },
  { id: 6, day: 4, start: 10, duration: 1.5, subject: "Systèmes", chapter: "Mémoire", type: "cours", color: T.orange },
  { id: 7, day: 5, start: 9, duration: 3, subject: "Réseaux", chapter: "EXAM", type: "examen", color: T.red },
];

export const DOCS = [
  { id: 1, name: "Cours Réseaux Ch.3 – DHCP", type: "cours", subject: "Réseaux", size: "2.4 MB", date: "28 Sep", pages: 24 },
  { id: 2, name: "TD Réseaux – Corrigé TP2", type: "TD", subject: "Réseaux", size: "1.1 MB", date: "25 Sep", pages: 12 },
  { id: 3, name: "Examen 2023 – Réseaux", type: "examen", subject: "Réseaux", size: "3.2 MB", date: "20 Sep", pages: 8 },
  { id: 4, name: "Cours Maths – Analyse réelle", type: "cours", subject: "Mathématiques", size: "4.1 MB", date: "15 Sep", pages: 36 },
  { id: 5, name: "TP Algorithmique – Graphes", type: "TP", subject: "Algorithmique", size: "0.8 MB", date: "10 Sep", pages: 6 },
];

export const INITIAL_MESSAGES = [
  {
    id: 1,
    role: "assistant" as const,
    content: "Bonjour ! Je suis votre assistant IA pour la révision. Je peux vous expliquer des concepts, générer des quiz, résumer des chapitres, ou analyser votre planning. Que voulez-vous travailler aujourd'hui ?",
    time: "09:00",
  },
];

export const SUGGESTED_PROMPTS = [
  "Explique-moi le protocole DHCP",
  "Génère un quiz sur le routage",
  "Résume le chapitre VLAN",
  "Quels sont mes points faibles ?",
  "Planifie ma révision pour vendredi",
  "Compare VLAN et sous-réseaux",
];
